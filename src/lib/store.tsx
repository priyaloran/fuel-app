import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { DEFAULT_TARGETS, WEEK, dayIndex, macrosOf, mealById, sum, type Macros } from '@/data/plan';

export type Craving = {
  at: string; // ISO time
  hunger: number; // 1-5
  stress: number; // 1-5
  sleep: number; // hours last night
  want: string;
  choice: 'snack' | 'wait' | 'coach' | 'none';
};

export type State = {
  eaten: Record<string, string[]>; // date -> meal ids ticked off
  swaps: Record<string, string>; // `${date}:${index}` -> replacement meal id
  grocery: Record<string, boolean>;
  cravings: Craving[];
  bigDays: string[]; // dates logged as "big day" (never reset the streak)
  targets: Macros;
  reminders: boolean;
  health: boolean;
};

const KEY = 'fuel:v1';
const initial: State = { eaten: {}, swaps: {}, grocery: {}, cravings: [], bigDays: [], targets: DEFAULT_TARGETS, reminders: false, health: false };

export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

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

  const update = useCallback((fn: (s: State) => State) => setState(fn), []);
  const value = useMemo(() => ({ state, ready, update }), [state, ready, update]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** Today's planned meals, with any swaps applied. */
export function plannedMeals(state: State, date = new Date()) {
  const key = dateKey(date);
  return WEEK[dayIndex(date)].meals.map((id, i) => state.swaps[`${key}:${i}`] ?? id);
}

export function eatenMacros(state: State, date = new Date()) {
  const ids = state.eaten[dateKey(date)] ?? [];
  return sum(ids.map((id) => macrosOf(mealById(id))));
}

/** A day counts as on track when most planned meals were ticked. Big days are logged but never erase a streak. */
export function onTrackLast7(state: State) {
  let n = 0;
  for (let back = 1; back <= 7; back++) {
    const d = new Date();
    d.setDate(d.getDate() - back);
    const ticked = (state.eaten[dateKey(d)] ?? []).length;
    const planned = WEEK[dayIndex(d)].meals.length;
    if (ticked >= Math.max(2, planned - 2)) n++;
  }
  return n;
}
