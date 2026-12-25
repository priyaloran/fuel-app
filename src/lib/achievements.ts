// Achievements: consistent days, streaks, milestones and the cheat days they earn.
// A consistent day = meals (or macros) done, workout done (or a rest day), all supplements,
// all water, and no craving that went off plan. A planned cheat day never breaks a streak.
import { addDays, dateKey, eatenMacros, isRestDay, plannedMeals, SUPPLEMENTS, WATER_GOAL, type State } from '@/lib/store';

export type DayParts = { meals: boolean; workout: boolean; supps: boolean; water: boolean; cravings: boolean };

export const PART_LABEL: Record<keyof DayParts, string> = {
  meals: 'Meals or macros done',
  workout: 'Workout done',
  supps: 'All supplements',
  water: 'All your water',
  cravings: 'No off-plan cravings',
};

/** Choices for how often a cheat day is earned, in consistent days. 0 = no cheat days. */
export const CHEAT_CHOICES = [7, 14, 21, 30, 60, 0];

export const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];

export const TREATS = [
  'Brunch out',
  'Pizza night',
  'Favorite takeout',
  'Dessert, no counting',
  'Bakery run',
  'Movie + popcorn',
  'Drinks with friends',
  'Sleep in',
  'Rest instead of training',
  'Cook something fancy',
];

export function dayParts(state: State, d: Date): DayParts {
  const k = dateKey(d);
  const t = state.targets;
  const planned = plannedMeals(state, d);
  const own = state.own[k] ?? [];
  const replaced = new Set(own.map((o) => o.replaces));
  const ticked = state.eaten[k] ?? [];
  const allTicked = planned.every((id, i) => replaced.has(i) || ticked.includes(id));
  const ate = eatenMacros(state, d);
  const macrosHit = ate.kcal >= t.kcal * 0.9 && ate.kcal <= t.kcal * 1.1 && ate.p >= t.p * 0.9;
  const offPlan = state.cravings.some((c) => dateKey(new Date(c.at)) === k && c.choice === 'none');
  return {
    meals: allTicked || macrosHit,
    workout: isRestDay(state, d) || !!state.workouts[k],
    supps: (state.supps[k]?.length ?? 0) >= SUPPLEMENTS.length,
    water: (state.water[k] ?? 0) >= WATER_GOAL,
    cravings: !offPlan,
  };
}

export const isCheat = (state: State, d: Date) => !!state.cheatDays[dateKey(d)];
export const isConsistent = (state: State, d: Date) => Object.values(dayParts(state, d)).every(Boolean);

export type DayStatus = 'done' | 'cheat' | 'missed' | 'today' | 'future';

export function statusOf(state: State, d: Date, now = new Date()): DayStatus {
  const k = dateKey(d);
  const today = dateKey(now);
  if (k > today) return isCheat(state, d) ? 'cheat' : 'future';
  if (isCheat(state, d)) return 'cheat';
  if (isConsistent(state, d)) return 'done';
  return k === today ? 'today' : 'missed';
}

export type Stats = {
  streak: number; // days in a row, today included once it's complete
  best: number;
  total: number; // consistent days ever (cheat days not counted)
  earned: number; // cheat days earned
  planned: number; // cheat days planned or used
  available: number;
  toNext: number; // consistent days until the next cheat day
};

export function stats(state: State, now = new Date()): Stats {
  // Look back to the first day anything was logged (at most 2 years).
  const keys = [
    ...Object.keys(state.eaten),
    ...Object.keys(state.own),
    ...Object.keys(state.water),
    ...Object.keys(state.supps),
    ...Object.keys(state.workouts),
  ].sort();
  const first = keys[0];
  let total = 0;
  let best = 0;
  let run = 0;
  let streak = 0;
  if (first) {
    let d = addDays(now, -730);
    if (dateKey(d) < first) {
      const [y, m, day] = first.split('-').map(Number);
      d = new Date(y, m - 1, day);
    }
    const today = dateKey(now);
    for (; dateKey(d) <= today; d = addDays(d, 1)) {
      const st = statusOf(state, d, now);
      if (st === 'done') total++;
      if (st === 'done' || st === 'cheat') run++;
      else if (st === 'missed') run = 0;
      best = Math.max(best, run);
    }
    streak = run;
  }
  const every = state.cheatEvery;
  const earned = every > 0 ? Math.floor(total / every) : 0;
  const planned = Object.keys(state.cheatDays).length;
  return { streak, best, total, earned, planned, available: Math.max(0, earned - planned), toNext: every > 0 ? every - (total % every) : 0 };
}
