// Talks to the coach server (supabase/functions/coach). Needs Supabase set up and you signed in.
import { RECIPE_PICS } from '@/data/food';
import { ING, MEALS, SLOT_LABEL, type Meal, type Slot } from '@/data/plan';
import { fits } from '@/lib/profile';
import { dateKey, plannedMeals, workoutFor, type State } from '@/lib/store';
import { supabase } from '@/lib/supabase';

export type ChatTurn = { role: 'user' | 'assistant'; text: string };

export async function aiAvailable(): Promise<boolean> {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  return !!data.session;
}

function profileLine(state: State) {
  const p = state.profile;
  if (!p) return 'No profile yet.';
  return [
    `Name ${p.name}`,
    `goals: ${p.goals.join(', ')}`,
    `diet: ${p.diet}${p.allergies ? `, allergies: ${p.allergies}` : ''}`,
    `likes: ${p.likes.join(', ') || 'none given'}`,
    `keep out: ${[...p.dislikes, p.dislikeText].filter(Boolean).join(', ') || 'nothing'}`,
    `trains ${p.trainDays}x a week (${p.fitLikes.join(', ') || 'general'})`,
    `${p.mealsPerDay} meals a day, cook time ${p.cookTime}, budget ${p.budget}`,
  ].join('; ');
}

const targetsLine = (s: State) => `${s.targets.kcal} kcal, ${s.targets.p} g protein, ${s.targets.c} g carbs, ${s.targets.f} g fat`;

/** What the coach knows about today. */
export function todayContext(state: State) {
  const now = new Date();
  const key = dateKey(now);
  const meals = plannedMeals(state, now).map((id) => {
    const m = MEALS.find((x) => x.id === id);
    return `${m ? SLOT_LABEL[m.slot] : 'Meal'}: ${m?.name ?? id}${(state.eaten[key] ?? []).includes(id) ? ' (eaten)' : ''}`;
  });
  const own = (state.own[key] ?? []).map((o) => `Logged: ${o.name} (${o.kcal} kcal)`);
  const cravings = state.cravings.filter((c) => c.at.startsWith(key)).map((c) => `Craving: ${c.want}, hunger ${c.hunger}/5, stress ${c.stress}/5`);
  return [
    `Profile: ${profileLine(state)}`,
    `Targets: ${targetsLine(state)}`,
    `Today (${now.toLocaleDateString('en-US', { weekday: 'long' })}): workout ${workoutFor(state, now)}`,
    ...meals,
    ...own,
    ...cravings,
    `Water ${state.water[key] ?? 0} of 3 bottles.`,
  ].join('\n');
}

export async function askCoach(state: State, turns: ChatTurn[]): Promise<string> {
  if (!supabase) throw new Error('The AI coach isn’t set up yet.');
  const { data, error } = await supabase.functions.invoke('coach', { body: { mode: 'chat', context: todayContext(state), messages: turns } });
  if (error) throw new Error('Couldn’t reach the coach. Check your connection and that you’re signed in.');
  if (data?.error) throw new Error(data.error);
  return data.reply as string;
}

type RawRecipe = { name: string; slot: Slot; minutes: number; pic: string; items: { ing: string; qty: number }[]; steps: string[]; why: string };

/** Ask the coach for new recipes. Only ingredients the app knows are kept, so macros stay accurate. */
export async function aiRecipes(state: State, slot?: Slot, count = 3): Promise<(Meal & { why: string })[]> {
  if (!supabase) throw new Error('The AI coach isn’t set up yet.');
  const name = (id: string) => MEALS.find((m) => m.id === id)?.name ?? id;
  const ratings = Object.entries(state.ratings);
  const { data, error } = await supabase.functions.invoke('coach', {
    body: {
      mode: 'recipes',
      profile: profileLine(state),
      targets: targetsLine(state),
      loved: ratings.filter(([, r]) => r === 'love').map(([id]) => name(id)),
      disliked: ratings.filter(([, r]) => r === 'nope').map(([id]) => name(id)),
      ingredients: Object.entries(ING).map(([key, i]) => ({ key, name: i.name, unit: i.unit })),
      pics: RECIPE_PICS,
      slot,
      count,
    },
  });
  if (error) throw new Error('Couldn’t reach the coach. Check your connection and that you’re signed in.');
  if (data?.error) throw new Error(data.error);
  const stamp = Date.now();
  return ((data?.recipes ?? []) as RawRecipe[])
    .map((r, i) => ({
      id: `ai-${stamp}-${i}`,
      name: r.name,
      slot: r.slot,
      minutes: r.minutes,
      icon: '',
      pic: r.pic,
      source: 'ai' as const,
      items: r.items.filter((x) => x.ing in ING && x.qty > 0).map((x) => [x.ing, x.qty] as [string, number]),
      steps: r.steps,
      why: r.why,
    }))
    .filter((m) => m.items.length > 0 && fits(m, state.profile));
}
