// The coach's words. Rule-based for now; the AI coach will replace these once it has a small server.
// One rule never changes: no low-calorie "payback" days. The fix for a big day is a normal day.
import { WEEK, dayIndex, macrosOf, mealById, type Macros } from '@/data/plan';
import { addDays, dateKey, eatenMacros, hasLog, plannedMeals, plannedTotal, thisWeek, type DayCheck, type OwnMeal, type State } from '@/lib/store';

export const QUOTES = [
  'Consistency beats intensity. Every single time.',
  'The next meal is the win. Not the perfect week.',
  'You don’t have to earn food. You fuel the work.',
  'Strong is built on boring days done well.',
  'One big day is one day. Tomorrow is just normal.',
  'Eat like someone who trains. Because you do.',
  'Show up at 80% today. That’s how 100% happens.',
  'Discipline is remembering what you want most.',
  'Small plates of progress add up to a whole new you.',
  'Feed the athlete, not the guilt.',
];

export const quoteOfDay = (d = new Date()) => {
  const n = Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  return QUOTES[n % QUOTES.length];
};

const k = (n: number) => Math.round(n).toLocaleString();

/** Why today's plan looks the way it does, based on yesterday and the week so far. */
export function whyToday(state: State, now = new Date()): string {
  const t = state.targets;
  const today = WEEK[dayIndex(now)];
  const plan = plannedTotal(state, now);
  const y = addDays(now, -1);
  const lines: string[] = [];

  if (hasLog(state, y)) {
    const ate = eatenMacros(state, y);
    const diff = ate.kcal - t.kcal;
    if (diff > 300) {
      lines.push(`Yesterday came in about ${k(diff)} kcal over. Today stays at your normal ${k(t.kcal)}, not lower, because a skipped-meal day is what sets up the next big one.`);
      lines.push('Lunch and dinner are high-protein and filling on purpose, so the evening stays calm.');
    } else if (diff < -400) {
      lines.push(`Yesterday was about ${k(-diff)} kcal under. Today gives you the full ${k(t.kcal)} so you recover for training and cravings stay quiet tonight.`);
    } else {
      lines.push(`Yesterday landed within ${k(Math.abs(diff))} kcal of target. Same steady plan today. This is exactly how it’s supposed to feel.`);
    }
    if (ate.p < t.p - 25) lines.push(`Protein was ${ate.p} g, so today front-loads it at breakfast.`);
  } else {
    lines.push(`Today’s plan is ${k(plan.kcal)} kcal and ${plan.p} g protein, spread over ${today.meals.length} meals so you’re never starving by dinner.`);
  }

  const logged = thisWeek(now).filter((d) => d < now && dateKey(d) !== dateKey(now) && hasLog(state, d));
  if (logged.length >= 2) {
    const avg = logged.reduce((a, d) => a + eatenMacros(state, d).kcal, 0) / logged.length;
    lines.push(`This week you’re averaging ${k(avg)} kcal a day across ${logged.length} logged days.`);
  }

  if (today.meals.includes('flex')) lines.push('Tonight is your planned flex meal. Enjoy it fully, no catching up tomorrow.');
  else if (today.meals.includes('choc')) lines.push('The chocolate is in the plan so a sweet craving has somewhere to go.');
  if (/Strength/.test(today.training)) lines.push('Carbs sit around your workout to fuel the lift and the stairs.');
  return lines.join(' ');
}

export type Impact = { headline: string; today: string[]; week: string[] };

/** What changes if you eat this meal, today and across the rest of the week. */
export function ownMealImpact(state: State, meal: OwnMeal, now = new Date()): Impact {
  const t = state.targets;
    const after = plannedTotal(state, now, meal);
  const diff = after.kcal - t.kcal;
  const today: string[] = [];
  const week: string[] = [];
  const replaced = meal.replaces !== null ? mealById(plannedMeals(state, now)[meal.replaces]) : null;
  const left = plannedMeals(state, now).filter((_, i) => i !== meal.replaces);
  const daysLeft = 6 - dayIndex(now);

  let headline: string;
  if (Math.abs(diff) <= 120) {
    headline = `This fits. Your day lands at ${k(after.kcal)} kcal, right on target.`;
  } else if (diff > 0 && diff <= 350) {
    headline = `This puts today about ${k(diff)} kcal over. Easy to absorb today.`;
    if (left.includes('choc')) today.push('Skip tonight’s chocolate (−120 kcal).');
    today.push(`Add a ${diff > 200 ? 25 : 15}-minute walk or ${diff > 200 ? 15 : 10} extra minutes on the stair climber.`);
    if (diff > 220 && left.some((id) => mealById(id).slot === 'snack')) today.push('Swap your snack for the banana shake, the lightest one.');
  } else if (diff > 350) {
    const spread = Math.min(200, Math.ceil(diff / Math.max(1, daysLeft) / 10) * 10);
    headline = `This makes today about ${k(diff)} kcal over. Don’t skip anything. We’ll spread it out instead.`;
    today.push('Keep your next meal exactly as planned, with the protein.');
    today.push('Add a 20-minute walk after you eat.');
    if (daysLeft > 0) {
      week.push(`Over the next ${Math.min(daysLeft, 3)} days, about ${spread} kcal less each day. Never a low day.`);
      if (daysLeft >= 1) {
        const next = WEEK[dayIndex(now) + 1];
        week.push(next.meals.includes('choc') ? `Swap ${next.name}’s chocolate for fruit.` : `Keep ${next.name}’s flex meal a little lighter, and enjoy it.`);
      }
      if (daysLeft >= 2) week.push('Pick the lighter snack once this week (banana shake instead of the yogurt bowl).');
    } else {
      week.push('It’s the end of the week. Let it go. Monday starts at your normal target.');
    }
  } else {
    headline = `You’re about ${k(-diff)} kcal under for today. Eat a bit more so tonight doesn’t turn into a craving.`;
    today.push('Add a Greek yogurt bowl or a protein shake this afternoon.');
  }

  if (replaced) {
    const rp = meal.p - macrosOf(replaced).p;
    if (meal.p < 20) today.push(`Protein is low (${meal.p} g). Add Greek yogurt or a shake to stay near ${t.p} g.`);
    else if (rp > 0) today.push(`Nice: this has more protein than the ${replaced.name.toLowerCase()} it replaces.`);
  } else if (meal.p < 15) {
    today.push('Mostly carbs and fat. Pair your next meal with extra protein.');
  }
  if (after.f > t.f + 20) today.push(`Fat runs high today (${after.f} g). Go easy on oil and avocado at dinner.`);

  return { headline, today, week };
}

export const CHECK_QS: { key: keyof DayCheck; q: string; options: string[] }[] = [
  { key: 'mood', q: 'How are you feeling?', options: ['Great', 'Good', 'Meh', 'Stressed'] },
  { key: 'energy', q: 'Energy right now?', options: ['High', 'Normal', 'Low'] },
  { key: 'body', q: 'Since yesterday you’ve been…', options: ['On plan', 'A bit over', 'Way over', 'Under'] },
];

export function checkReply(c: Partial<DayCheck>): string {
  if (c.body === 'Way over') return 'Thanks for being honest. Today is a normal day, full meals, no skipping. That’s how the cycle breaks.';
  if (c.body === 'Under') return 'Eat all of today’s meals. Under-eating is what makes the big days louder.';
  if (c.mood === 'Stressed') return 'Stress makes cravings louder. Keep your snack ready for mid-afternoon and take a 10-minute walk.';
  if (c.energy === 'Low') return 'Low energy: have breakfast within an hour of waking and get the carbs in before training.';
  if (c.body === 'A bit over') return 'Totally fine. Nothing to make up. Stick to today’s plan.';
  return 'Love it. Keep doing exactly this.';
}

export const macrosLine = (m: Macros) => `${k(m.kcal)} kcal · ${m.p}P ${m.c}C ${m.f}F`;
