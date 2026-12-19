// Coach pick for a craving: something that actually hits the spot, and how today shifts to make room.
import { MEALS, SLOT_LABEL, macrosOf, mealById, type Macros } from '@/data/plan';
import { dateKey, plannedMeals, plannedTotal, type OwnMeal, type State } from '@/lib/store';

type Pick = Macros & { name: string; pic: string; why: string };

const PICKS: Record<string, [Pick, Pick]> = {
  // [lighter, bigger] for each kind of craving
  Sweet: [
    { name: 'Chocolate yogurt cup', pic: 'chocyog', kcal: 170, p: 16, c: 20, f: 4, why: 'Real chocolate plus protein, so the sweet tooth is handled and you stay full.' },
    { name: 'Banana “nice cream” with cocoa and peanut butter', pic: 'nicecream', kcal: 260, p: 8, c: 40, f: 9, why: 'Cold, creamy and sweet like ice cream, at about a third of the calories.' },
  ],
  Salty: [
    { name: 'Air-popped popcorn, 3 cups, with parmesan', pic: 'popcorn', kcal: 140, p: 6, c: 19, f: 4, why: 'A big salty bowl you can graze on for a while.' },
    { name: 'Tuna cucumber bites with everything seasoning', pic: 'tunabites', kcal: 170, p: 26, c: 4, f: 4, why: 'Salty and savory with lots of protein, so it ends the craving.' },
  ],
  Crunchy: [
    { name: 'Rice cakes with peanut butter and apple slices', pic: 'ricecake', kcal: 210, p: 6, c: 30, f: 8, why: 'Crunch, sweet and a little fat to make it stick.' },
    { name: 'Apple, peanut butter and cottage cheese', pic: 'applecott', kcal: 320, p: 20, c: 32, f: 12, why: 'Crunchy and filling enough to count as a real snack.' },
  ],
  'Something big': [
    { name: 'Egg white veggie scramble on toast', pic: 'eggtoast', kcal: 280, p: 28, c: 24, f: 6, why: 'A real plate of hot food that feels big without being a lot.' },
    { name: 'Half a turkey burrito bowl', pic: 'burrito', kcal: 330, p: 25, c: 30, f: 11, why: 'A proper meal-sized bowl. Big hunger is real hunger.' },
  ],
  'Just bored': [
    { name: 'Hot tea and 2 squares of dark chocolate', pic: 'tea', kcal: 120, p: 2, c: 9, f: 9, why: 'Something warm to sip and a small treat. Then do something with your hands for 10 minutes.' },
    { name: 'Sparkling water, a 10-minute walk, then decide', pic: 'water', kcal: 0, p: 0, c: 0, f: 0, why: 'Boredom passes. If you’re still hungry after the walk, have your planned snack.' },
  ],
};

export type CoachPick = {
  pick: Pick;
  changes: string[];
  apply: (s: State) => State;
};

/** One clear recommendation, and the exact changes it makes to today. */
export function coachPick(state: State, want: string, hunger: number, now = new Date()): CoachPick {
  const [light, big] = PICKS[want] ?? PICKS.Sweet;
  const pick = hunger >= 4 ? big : light;
  const key = dateKey(now);
  const meals = plannedMeals(state, now);
  const taken = new Set((state.own[key] ?? []).map((o) => o.replaces));
  const eaten = new Set(state.eaten[key] ?? []);
  const open = (slot: string) => meals.findIndex((id, i) => mealById(id).slot === slot && !taken.has(i) && !eaten.has(id));

  // Replace the treat first (it was there for exactly this), otherwise the snack, otherwise add it.
  const treat = open('treat');
  const snack = open('snack');
  const replaces = treat >= 0 ? treat : snack >= 0 && pick.kcal >= 150 ? snack : -1;
  const own: OwnMeal = { id: `crave-${Date.now()}`, name: pick.name, kcal: pick.kcal, p: pick.p, c: pick.c, f: pick.f, replaces: replaces >= 0 ? replaces : null };
  const changes: string[] = [];
  if (replaces >= 0) changes.push(`Replaces your ${SLOT_LABEL[mealById(meals[replaces]).slot].toLowerCase()} (${mealById(meals[replaces]).name.toLowerCase()}).`);
  else changes.push('Added as an extra snack.');

  // If the day now runs over, swap tonight's dinner for the lightest dinner you haven't said no to.
  const after = plannedTotal(state, now, own);
  const over = after.kcal - state.targets.kcal;
  let dinnerSwap: { index: number; id: string } | null = null;
  const dinner = open('dinner');
  if (over > 120 && dinner >= 0) {
    const cur = meals[dinner];
    const lighter = MEALS.filter((m) => m.slot === 'dinner' && !m.fixed && state.ratings[m.id] !== 'nope' && macrosOf(m).kcal < macrosOf(mealById(cur)).kcal - 60).sort(
      (a, b) => Number(state.ratings[b.id] === 'love') - Number(state.ratings[a.id] === 'love') || macrosOf(a).kcal - macrosOf(b).kcal,
    )[0];
    if (lighter) {
      dinnerSwap = { index: dinner, id: lighter.id };
      changes.push(`Dinner becomes ${lighter.name.toLowerCase()} (${macrosOf(lighter).kcal - macrosOf(mealById(cur)).kcal} kcal).`);
    } else {
      changes.push('Add a 15-minute walk after dinner.');
    }
  } else if (over > 120) {
    changes.push('Add a 15-minute walk this evening.');
  }
  if (Math.abs(over) <= 120 || (dinnerSwap && over - (macrosOf(mealById(meals[dinnerSwap.index])).kcal - macrosOf(mealById(dinnerSwap.id)).kcal) <= 120)) {
    changes.push('Your day still lands on target. Nothing else to do.');
  }

  const apply = (s: State): State => ({
    ...s,
    own: { ...s.own, [key]: [...(s.own[key] ?? []), own] },
    swaps: dinnerSwap ? { ...s.swaps, [`${key}:${dinnerSwap.index}`]: dinnerSwap.id } : s.swaps,
  });

  return { pick, changes, apply };
}
