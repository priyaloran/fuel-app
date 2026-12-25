import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { DEFAULT_TARGETS, WEEK, dayIndex, macrosOf, mealById, registerCustomMeals, sum, type Macros, type Meal } from '@/data/plan';
import { isRest, type Profile } from '@/lib/profile';
import { supabase } from '@/lib/supabase';
import { pull, push } from '@/lib/sync';

export type Craving = {
  at: string; // ISO time
  hunger: number; // 1-5
  stress: number; // 1-5
  sleep: number; // hours last night
  want: string;
  choice: 'snack' | 'wait' | 'coach' | 'none';
};

/** A meal you logged yourself instead of (or on top of) the plan. */
export type OwnMeal = Macros & { id: string; name: string; replaces: number | null };

export type Reminder = { id: string; label: string; hour: number; minute: number; on: boolean };

export type DayCheck = { mood: string; energy: string; body: string };

/** A cheat day you earned with a milestone and planned yourself. */
export type CheatDay = { treats: string[]; note: string };

export type State = {
  eaten: Record<string, string[]>; // date -> meal ids ticked off
  swaps: Record<string, string>; // `${date}:${index}` -> replacement meal id
  own: Record<string, OwnMeal[]>; // date -> meals logged with "My Own Meal"
  ratings: Record<string, 'love' | 'nope'>; // meal id -> how you liked it
  water: Record<string, number>; // date -> bottles
  supps: Record<string, string[]>; // date -> supplements taken
  checks: Record<string, DayCheck>; // date -> daily check-in
  workouts: Record<string, boolean>; // date -> workout done
  journal: Record<string, { photo?: string; notes?: string }>; // date -> progress photo and notes
  grocery: Record<string, boolean>; // `${monday}:${ingredient}` -> in the cart
  plans: Record<string, string[][]>; // monday -> meal ids per day (built from your favorites)
  cravings: Craving[];
  cheatDays: Record<string, CheatDay>; // date -> your curated cheat day
  myMeals: Meal[]; // recipes you added or the coach wrote
  chat: { role: 'user' | 'assistant'; text: string }[]; // your conversation with the AI coach
  cheatEvery: number; // consistent days per earned cheat day (you choose; 0 = off)
  targets: Macros;
  workoutTime: { hour: number; minute: number };
  reminders: boolean; // master switch
  alerts: Reminder[];
  health: boolean;
  profile: Profile | null; // sign-up answers; null until the questionnaire is done
};

export const DEFAULT_ALERTS: Reminder[] = [
  { id: 'breakfast', label: 'Breakfast', hour: 7, minute: 30, on: true },
  { id: 'supplements', label: 'Supplements', hour: 8, minute: 0, on: true },
  { id: 'lunch', label: 'Lunch', hour: 12, minute: 30, on: true },
  { id: 'water', label: 'Water', hour: 15, minute: 0, on: true },
  { id: 'dinner', label: 'Dinner', hour: 19, minute: 0, on: true },
];

export const SUPPLEMENTS = ['Creatine 5 g', 'Vitamin D', 'Iron', 'Magnesium'];
export const WATER_GOAL = 3; // bottles

const KEY = 'fuel:v1';
const initial: State = {
  eaten: {}, swaps: {}, own: {}, ratings: {}, water: {}, supps: {}, checks: {}, workouts: {}, journal: {}, grocery: {}, plans: {}, cravings: [], cheatDays: {}, myMeals: [], chat: [], cheatEvery: 30,
  targets: DEFAULT_TARGETS, workoutTime: { hour: 18, minute: 0 }, reminders: false, alerts: DEFAULT_ALERTS, health: false, profile: null,
};

export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const fromKey = (k: string) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** Monday to Sunday of the current week. */
export const thisWeek = (d = new Date()) => {
  const mon = addDays(d, -dayIndex(d));
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i));
};

type Ctx = { state: State; ready: boolean; update: (fn: (s: State) => State) => void };
const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  // Cloud backup (only when Supabase is set up and you're signed in).
  const fromCloud = useRef(false);
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (!supabase || !ready) return;
    const restore = async () => {
      const remote = await pull().catch(() => null);
      if (remote) {
        fromCloud.current = true;
        setState({ ...initial, ...remote });
      } else {
        push(latest.current).catch(() => {});
      }
    };
    restore();
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN') restore();
    });
    return () => data.subscription.unsubscribe();
  }, [ready]);
  useEffect(() => {
    if (!supabase || !ready) return;
    if (fromCloud.current) {
      fromCloud.current = false;
      return;
    }
    const t = setTimeout(() => push(state).catch(() => {}), 2500);
    return () => clearTimeout(t);
  }, [state, ready]);

  // Keep your own recipes in the shared library before anything reads it.
  registerCustomMeals(state.myMeals);

  const update = useCallback((fn: (s: State) => State) => setState(fn), []);
  const value = useMemo(() => ({ state, ready, update }), [state, ready, update]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** The day's planned meals, with swaps applied. */
/** The week's base plan: one you built from favorites, or the standard week. */
export function weekPlan(state: State, monday: Date): string[][] {
  return state.plans[dateKey(monday)] ?? WEEK.map((d) => d.meals);
}

export function plannedMeals(state: State, date = new Date()) {
  const key = dateKey(date);
  const base = weekPlan(state, thisWeek(date)[0])[dayIndex(date)];
  return base.map((id, i) => state.swaps[`${key}:${i}`] ?? id);
}

/**
 * Portion size for a day, so the planned meals add up to your calorie target.
 * Change the target and every recipe scales with it (flex meals stay as they are).
 */
export function portionFor(state: State, date = new Date()): number {
  let fixed = 0;
  let scalable = 0;
  for (const id of plannedMeals(state, date)) {
    const m = mealById(id);
    if (m.fixed) fixed += m.fixed.kcal;
    else scalable += macrosOf(m).kcal;
  }
  if (!scalable) return 1;
  const r = (state.targets.kcal - fixed) / scalable;
  return Math.round(Math.min(1.6, Math.max(0.7, r)) * 20) / 20;
}

export const scaleMacros = (m: Macros, x: number): Macros =>
  x === 1 ? m : { kcal: Math.round(m.kcal * x), p: Math.round(m.p * x), c: Math.round(m.c * x), f: Math.round(m.f * x) };

/** A meal's macros at that day's portion size. */
export function mealMacros(state: State, id: string, date = new Date()): Macros {
  const m = mealById(id);
  return m.fixed ? m.fixed : scaleMacros(macrosOf(m), portionFor(state, date));
}

/** What the day adds up to if you eat everything planned, counting your own meals and what they replace. */
export function plannedTotal(state: State, date = new Date(), extra?: OwnMeal) {
  const own = [...(state.own[dateKey(date)] ?? []), ...(extra ? [extra] : [])];
  const replaced = new Set(own.map((o) => o.replaces).filter((i): i is number => i !== null));
  const plan = plannedMeals(state, date)
    .filter((_, i) => !replaced.has(i))
    .map((id) => mealMacros(state, id, date));
  return sum([...plan, ...own]);
}

/** What you actually ate: ticked meals plus your own logged meals. */
export function eatenMacros(state: State, date = new Date()) {
  const key = dateKey(date);
  const ids = state.eaten[key] ?? [];
  return sum([...ids.map((id) => mealMacros(state, id, date)), ...(state.own[key] ?? [])]);
}

/** True when anything was logged that day. */
export const hasLog = (state: State, date: Date) => {
  const key = dateKey(date);
  return (state.eaten[key]?.length ?? 0) + (state.own[key]?.length ?? 0) > 0;
};

/** The workout for a day: from the sign-up answers, or the standard week. */
export const workoutFor = (state: State, date = new Date()) => state.profile?.training[dayIndex(date)] ?? WEEK[dayIndex(date)].training;
export const isRestDay = (state: State, date = new Date()) => isRest(workoutFor(state, date));
