// Learns from "Loved it" / "Not for me" and uses it for recommendations and future weeks.
import { MEALS, WEEK, macrosOf, mealById, type Meal, type Slot } from '@/data/plan';
import { fits, likeScore, slotsFor } from '@/lib/profile';
import { addDays, dateKey, thisWeek, type State } from '@/lib/store';

const ingredients = (m: Meal) => new Set(m.items.map(([k]) => k));

export type Rec = { meal: Meal; reason: string };

/** Unrated recipes ranked by how much they share with meals you loved (and avoid what you didn't). */
export function recommendations(state: State, n = 4): Rec[] {
  const loved = MEALS.filter((m) => state.ratings[m.id] === 'love');
  const nope = MEALS.filter((m) => state.ratings[m.id] === 'nope');
  const pool = MEALS.filter((m) => !state.ratings[m.id] && !m.fixed && fits(m, state.profile));
  const scored = pool.map((m) => {
    const mine = ingredients(m);
    let best: { meal: Meal; shared: string[] } | null = null;
    let score = 0;
    for (const l of loved) {
      const shared = [...ingredients(l)].filter((k) => mine.has(k));
      score += shared.length + (l.slot === m.slot ? 0.5 : 0);
      if (!best || shared.length > best.shared.length) best = { meal: l, shared };
    }
    for (const x of nope) score -= [...ingredients(x)].filter((k) => mine.has(k)).length * 1.2;
    const reason =
      best && best.shared.length
        ? `Because you loved ${best.meal.name.toLowerCase()}`
        : loved.length
          ? `Something new for your ${m.slot}`
          : `New to try · ${m.minutes} min`;
    return { meal: m, score, reason };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, n).map(({ meal, reason }) => ({ meal, reason }));
}

/** Monday of the week after `d`. */
export const nextMonday = (d = new Date()) => addDays(thisWeek(d)[0], 7);

/** Build a week that hits the targets, fits the diet and leans on loved meals. Deterministic for a given week. */
export function buildWeek(state: State, monday: Date): string[][] {
  const t = state.targets;
  const p = state.profile;
  const seed = monday.getDate() + monday.getMonth() * 31;
  const used: Record<string, number> = {};
  const slotsByDay = p ? slotsFor(p) : WEEK.map((d) => d.meals.map((id) => mealById(id).slot));
  const pool = (slot: Slot) => {
    const ok = (m: Meal) => m.slot === slot && !m.fixed && state.ratings[m.id] !== 'nope';
    const a = MEALS.filter((m) => ok(m) && fits(m, p));
    const b = a.length ? a : MEALS.filter((m) => ok(m) && fits(m, p, true));
    return (b.length ? b : MEALS.filter(ok)).map((m) => m.id);
  };
  const score = (id: string, di: number, yesterday: string[]) => {
    let sc = state.ratings[id] === 'love' ? 2.5 : 0;
    if (yesterday.includes(id)) sc -= 3;
    sc -= (used[id] ?? 0) * 1.2;
    sc += likeScore(mealById(id), p);
    sc += (((id.length * 7 + seed + di * 13) % 10) / 10) * 0.8; // a little variety week to week
    return sc;
  };
  let yesterday: string[] = [];
  return slotsByDay.map((slots, di) => {
    // Sunday dinner is the planned flex meal.
    const options = slots.map((slot) => (di === 6 && slot === 'dinner' ? ['flex'] : pool(slot)));
    let best: string[] = options.map((o) => o[0]);
    let bestScore = -Infinity;
    const walk = (i: number, pick: string[]) => {
      if (i === options.length) {
        const m = pick.map((id) => macrosOf(mealById(id)));
        const kcal = m.reduce((a, x) => a + x.kcal, 0);
        const pr = m.reduce((a, x) => a + x.p, 0);
        let sc = -Math.abs(kcal - t.kcal) / 40 - Math.max(0, t.p - pr) / 6;
        for (const id of pick) sc += score(id, di, yesterday);
        if (sc > bestScore) {
          bestScore = sc;
          best = [...pick];
        }
        return;
      }
      for (const id of options[i]) walk(i + 1, [...pick, id]);
    };
    walk(0, []);
    // Still well under target (bigger eaters)? Add a second snack instead of making portions odd.
    const kcal = best.reduce((a, id) => a + macrosOf(mealById(id)).kcal, 0);
    if (kcal < t.kcal - 250) {
      const extra = pool('snack')
        .filter((id) => !best.includes(id))
        .sort((x, y) => Math.abs(macrosOf(mealById(x)).kcal - (t.kcal - kcal)) - Math.abs(macrosOf(mealById(y)).kcal - (t.kcal - kcal)))[0];
      if (extra) best = [...best, extra];
    }
    for (const id of best) used[id] = (used[id] ?? 0) + 1;
    yesterday = best;
    return best;
  });
}

export const weekKey = (monday: Date) => dateKey(monday);
export const SLOT_ORDER: Slot[] = ['breakfast', 'lunch', 'snack', 'dinner', 'treat'];

/**
 * Rate a meal and let next week follow: next week's plan is rebuilt around what you love
 * and without what you don't. This week stays as it is so today doesn't shuffle.
 */
export function rateMeal(state: State, id: string, r: 'love' | 'nope'): State {
  const ratings = { ...state.ratings };
  if (ratings[id] === r) delete ratings[id];
  else ratings[id] = r;
  return refreshNextWeek({ ...state, ratings });
}

export function refreshNextWeek(state: State): State {
  if (!state.profile) return state;
  const mon = nextMonday();
  return { ...state, plans: { ...state.plans, [weekKey(mon)]: buildWeek(state, mon) } };
}
