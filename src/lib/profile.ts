// Sign-up answers and everything the app works out from them: targets, workouts, which meals fit.
import { MEALS, macrosOf, type Macros, type Meal, type Slot } from '@/data/plan';

export type Profile = {
  name: string;
  goals: string[];
  sex: 'Female' | 'Male' | 'Prefer not to say';
  age: number;
  heightIn: number;
  weightLb: number;
  trainDays: number;
  job: 'Desk' | 'On my feet' | 'Physical';
  sessionMin: number;
  diet: string;
  allergies: string;
  likes: string[];
  dislikes: string[];
  dislikeText: string;
  fitLikes: string[];
  fitDislikes: string[];
  gym: 'Gym' | 'Home' | 'Both';
  style: 'Guided classes' | 'On my own' | 'Mix';
  budget: 'Cheap' | 'Some' | 'No limit';
  wake: { hour: number; minute: number };
  workoutWhen: 'Morning' | 'Lunch' | 'Evening' | 'Varies';
  mealsPerDay: 3 | 4 | 5;
  cookTime: 'Under 10 min' | '20 min' | '30+ min' | 'Batch cook';
  coach: 'ai' | 'none';
  training: string[]; // Monday first, worked out from the answers
};

export const GOALS = ['More muscle', 'More toned', 'Lose fat', 'Feel lighter', 'Body shape', 'Get stronger', 'Performance', 'Get into a sport', 'Eat cleaner', 'More energy', 'Stop the overeat-then-restrict cycle'];
export const DIETS = ['No restrictions', 'Vegetarian', 'Vegan', 'Pescatarian', 'Gluten-free', 'Dairy-free', 'Halal', 'Kosher'];
export const FOOD_LIKES = ['Sweet tooth', 'Savory', 'Spicy', 'Fried and crispy', 'Easy to make', 'Cheapest meals', 'High protein', 'Big portions', 'Meal prep', 'Eat out a lot'];
export const FOOD_DISLIKES = ['Tomatoes', 'Fish', 'Seafood', 'Eggs', 'Dairy', 'Avocado', 'Spicy food', 'Peanuts', 'Beans', 'Tofu', 'Rice', 'Pasta', 'Chocolate'];
export const FITNESS = ['Lifting weights', 'Running', 'Stair climber', 'Pilates', 'Yoga', 'Cycling / spin', 'HIIT', 'Walking', 'Dance', 'Swimming', 'Sports', 'Home workouts'];

export const DEFAULT_PROFILE: Profile = {
  name: '', goals: [], sex: 'Female', age: 28, heightIn: 65, weightLb: 145, trainDays: 4, job: 'Desk', sessionMin: 45,
  diet: 'No restrictions', allergies: '', likes: [], dislikes: [], dislikeText: '', fitLikes: [], fitDislikes: [],
  gym: 'Gym', style: 'Mix', budget: 'Some', wake: { hour: 7, minute: 0 }, workoutWhen: 'Evening', mealsPerDay: 4,
  cookTime: '20 min', coach: 'ai', training: [],
};

// ---------- Targets ----------

const FAT_LOSS = ['Lose fat', 'Feel lighter', 'More toned', 'Body shape'];
const BUILD = ['More muscle', 'Get stronger'];

export function targetsFor(p: Profile): Macros & { why: string } {
  const kg = p.weightLb * 0.4536;
  const cm = p.heightIn * 2.54;
  const base = 10 * kg + 6.25 * cm - 5 * p.age;
  const bmr = p.sex === 'Male' ? base + 5 : p.sex === 'Female' ? base - 161 : base - 78;
  const daily = { Desk: 1.2, 'On my feet': 1.35, Physical: 1.5 }[p.job];
  const training = (p.trainDays * p.sessionMin) / 60 / 7; // average training hours a day
  const tdee = bmr * Math.min(1.9, daily + training * 0.35);

  const losing = p.goals.some((g) => FAT_LOSS.includes(g));
  const building = p.goals.some((g) => BUILD.includes(g));
  const gentle = p.goals.includes('Stop the overeat-then-restrict cycle');
  let adjust = 0;
  let why = 'Set at maintenance so you can train hard and stay steady.';
  if (losing && building) {
    adjust = -150;
    why = 'A small deficit so you lose fat while building muscle.';
  } else if (losing) {
    adjust = gentle ? -250 : -350;
    why = gentle
      ? 'A gentle deficit. Big cuts are what trigger the overeat-then-restrict cycle, so we stay moderate.'
      : 'A moderate deficit you can keep up, with high protein to hold on to muscle.';
  } else if (building) {
    adjust = 200;
    why = 'A small surplus to build muscle without much fat gain.';
  } else if (p.goals.includes('Performance') || p.goals.includes('Get into a sport')) {
    adjust = 100;
    why = 'A little above maintenance to fuel training and recovery.';
  }
  const floor = p.sex === 'Male' ? 1800 : p.sex === 'Female' ? 1500 : 1600;
  const kcal = Math.round(Math.max(floor, bmr * 1.1, tdee + adjust) / 50) * 50;
  const perLb = building || p.goals.includes('More toned') ? 0.85 : 0.75;
  const pG = Math.round(Math.min(200, p.weightLb * perLb) / 5) * 5;
  const fG = Math.round((kcal * 0.27) / 9 / 5) * 5;
  const cG = Math.max(100, Math.round((kcal - pG * 4 - fG * 9) / 4 / 5) * 5);
  return { kcal, p: pG, c: cG, f: fG, why };
}

// ---------- Workouts ----------

const SESSION: Record<string, string[]> = {
  'Lifting weights': ['Strength: lower body', 'Strength: upper body', 'Strength: full body'],
  Running: ['Easy run', 'Interval run'],
  'Stair climber': ['Stair climber'],
  Pilates: ['Pilates'],
  Yoga: ['Yoga flow'],
  'Cycling / spin': ['Spin class'],
  HIIT: ['HIIT'],
  Walking: ['Long walk'],
  Dance: ['Dance class'],
  Swimming: ['Swim'],
  Sports: ['Sport or pickup game'],
  'Home workouts': ['Home bodyweight circuit'],
};
const CARDIO = ['Stair climber', 'Running', 'Cycling / spin', 'Walking', 'Swimming'];
const DAYS_ON: Record<number, number[]> = { 0: [], 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };

/** A Monday-first week of sessions built from what they enjoy. */
export function trainingFor(p: Profile): string[] {
  let likes = p.fitLikes.filter((x) => !p.fitDislikes.includes(x));
  if (p.gym === 'Home') likes = likes.filter((x) => x !== 'Stair climber' && x !== 'Cycling / spin');
  if (!likes.length) likes = p.gym === 'Home' ? ['Home workouts', 'Walking'] : ['Lifting weights', 'Walking'];
  const lift = likes.includes('Lifting weights');
  const cardio = likes.filter((x) => CARDIO.includes(x));
  const other = likes.filter((x) => x !== 'Lifting weights' && !CARDIO.includes(x));
  const on = DAYS_ON[Math.max(0, Math.min(7, p.trainDays))];
  const out: string[] = Array(7).fill('Rest day');
  let li = 0;
  let ci = 0;
  let oi = 0;
  on.forEach((d, k) => {
    const mins = p.sessionMin;
    if (lift && (k % 3 !== 2 || !other.length)) {
      const s = SESSION['Lifting weights'][li++ % 3];
      const add = cardio.length ? ` + ${Math.round(mins / 3)} min ${SESSION[cardio[ci++ % cardio.length]][0].toLowerCase()}` : '';
      out[d] = `${s}${add}`;
    } else if (other.length && (k % 2 === 0 || !cardio.length)) {
      const kind = other[oi++ % other.length];
      out[d] = `${SESSION[kind][0]}, ${mins} min`;
    } else {
      const kind = cardio.length ? cardio[ci++ % cardio.length] : other[oi++ % Math.max(1, other.length)] ?? 'Walking';
      const names = SESSION[kind] ?? ['Long walk'];
      out[d] = `${names[(ci + oi) % names.length]}, ${mins} min`;
    }
  });
  if (out[6] === 'Rest day') out[6] = 'Rest day + meal prep';
  return out;
}

export const isRest = (s: string) => /^Rest/.test(s);

export function workoutClock(p: Profile) {
  const w = p.wake.hour * 60 + p.wake.minute;
  const t = p.workoutWhen === 'Morning' ? Math.max(w + 45, 6 * 60) : p.workoutWhen === 'Lunch' ? 12 * 60 : 18 * 60;
  return { hour: Math.floor(t / 60), minute: t % 60 };
}

// ---------- Which meals fit ----------

const MEAT = ['chicken', 'turkey'];
const FISH = ['salmon', 'tuna'];
const SHELLFISH = ['shrimp'];
const EGG = ['egg', 'ewhite'];
const DAIRY = ['yog', 'cott', 'mozz', 'whey'];
const GLUTEN = ['bread', 'tort', 'pasta'];

const DISLIKE_ING: Record<string, string[]> = {
  Tomatoes: ['marinara', 'salsa'], Fish: FISH, Seafood: [...FISH, ...SHELLFISH], Eggs: EGG, Dairy: DAIRY, Avocado: ['avo'],
  'Spicy food': ['salsa'], Peanuts: ['pb'], Beans: ['beans', 'chickpeas', 'lentils'], Tofu: ['tofu'], Rice: ['rice'], Pasta: ['pasta'], Chocolate: ['choc'],
};

const has = (m: Meal, list: string[]) => m.items.some(([k]) => list.includes(k));

/** Does this meal fit the diet type (and, unless `dietOnly`, the dislikes)? */
export function fits(m: Meal, p: Profile | null, dietOnly = false): boolean {
  if (!p || m.fixed) return true;
  const d = p.diet;
  if (d === 'Vegetarian' && has(m, [...MEAT, ...FISH, ...SHELLFISH])) return false;
  if (d === 'Pescatarian' && has(m, MEAT)) return false;
  if (d === 'Vegan' && (has(m, [...MEAT, ...FISH, ...SHELLFISH, ...EGG, ...DAIRY, 'honey']))) return false;
  if (d === 'Gluten-free' && has(m, GLUTEN)) return false;
  if (d === 'Dairy-free' && has(m, DAIRY)) return false;
  if (d === 'Kosher' && (has(m, SHELLFISH) || (has(m, MEAT) && has(m, DAIRY)))) return false;
  if (dietOnly) return true;
  return !p.dislikes.some((x) => has(m, DISLIKE_ING[x] ?? []));
}

/** Extra points for meals that match what they like. */
export function likeScore(m: Meal, p: Profile | null): number {
  if (!p) return 0;
  let s = 0;
  if (p.likes.includes('Easy to make') || p.cookTime === 'Under 10 min') s -= Math.max(0, m.minutes - 10) / 5;
  if (p.likes.includes('Cheapest meals') || p.budget === 'Cheap') s -= has(m, ['salmon', 'shrimp']) ? 2 : 0;
  if (p.likes.includes('High protein')) s += macrosOf(m).p / 20;
  if (p.likes.includes('Spicy')) s += has(m, ['salsa']) ? 1 : 0;
  if (p.likes.includes('Meal prep') || p.cookTime === 'Batch cook') s += /Sunday|batch/i.test(m.steps.join(' ')) ? 1 : 0;
  return s;
}

/** The meal slots for each day, Monday first. Sunday dinner is always the planned flex meal. */
export function slotsFor(p: Profile | null): Slot[][] {
  const treat = !p || p.likes.includes('Sweet tooth') || p.goals.includes('Stop the overeat-then-restrict cycle') || p.mealsPerDay === 5;
  const base: Slot[] = !p || p.mealsPerDay >= 4 ? ['breakfast', 'lunch', 'snack', 'dinner'] : ['breakfast', 'lunch', 'dinner'];
  const day = treat ? [...base, 'treat' as Slot] : base;
  return Array.from({ length: 7 }, () => day);
}

export const mealsForSlot = (slot: Slot, p: Profile | null) => MEALS.filter((m) => m.slot === slot && !m.fixed && fits(m, p));
