// Learns from "Loved it" / "Not for me" and uses it for recommendations and future weeks.
import { MEALS, WEEK, macrosOf, mealById, type Meal, type Slot } from '@/data/plan';
import { addDays, dateKey, thisWeek, type State } from '@/lib/store';

const ingredients = (m: Meal) => new Set(m.items.map(([k]) => k));

export type Rec = { meal: Meal; reason: string };

/** Unrated recipes ranked by how much they share with meals you loved (and avoid what you didn't). */
export function recommendations(state: State, n = 4): Rec[] {
  const loved = MEALS.filter((m) => state.ratings[m.id] === 'love');
  const nope = MEALS.filter((m) => state.ratings[m.id] === 'nope');
  const pool = MEALS.filter((m) => !state.ratings[m.id] && !m.fixed);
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

/** Build a week that hits the targets and leans on loved meals. Deterministic for a given week. */
export function buildWeek(state: State, monday: Date): string[][] {
  const t = state.targets;
  const seed = monday.getDate() + monday.getMonth() * 31;
  const used: Record<string, number> = {};
  let yesterday: string[] = [];
  return WEEK.map((day, di) => {
    const slots = day.meals.map((id) => mealById(id).slot);
    const fixed = day.meals.map((id) => (mealById(id).fixed ? id : null)); // keep the flex meal
    const options = slots.map((slot, i) =>
      fixed[i] ? [fixed[i]!] : MEALS.filter((m) => m.slot === slot && !m.fixed && state.ratings[m.id] !== 'nope').map((m) => m.id),
    );
    let best: string[] = day.meals;
    let bestScore = -Infinity;
    const walk = (i: number, pick: string[]) => {
      if (i === options.length) {
        const m = pick.map((id) => macrosOf(mealById(id)));
        const kcal = m.reduce((a, x) => a + x.kcal, 0);
        const p = m.reduce((a, x) => a + x.p, 0);
        let score = -Math.abs(kcal - t.kcal) / 40 - Math.max(0, t.p - p) / 6;
        for (const id of pick) {
          if (state.ratings[id] === 'love') score += 2.5;
          if (yesterday.includes(id)) score -= 3;
          score -= (used[id] ?? 0) * 1.2;
          score += (((id.length * 7 + seed + di * 13) % 10) / 10) * 0.8; // a little variety week to week
        }
        if (score > bestScore) {
          bestScore = score;
          best = [...pick];
        }
        return;
      }
      for (const id of options[i]) walk(i + 1, [...pick, id]);
    };
    walk(0, []);
    for (const id of best) used[id] = (used[id] ?? 0) + 1;
    yesterday = best;
    return best;
  });
}

export const weekKey = (monday: Date) => dateKey(monday);
export const SLOT_ORDER: Slot[] = ['breakfast', 'lunch', 'snack', 'dinner', 'treat'];
