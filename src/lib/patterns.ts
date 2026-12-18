import type { Craving } from '@/lib/store';

const bucket = (h: number) => (h < 11 ? 'morning' : h < 15 ? 'midday' : h < 18 ? '3 to 6 PM' : h < 21 ? 'evening' : 'late night');

/** Plain-language patterns from craving check-ins. Needs at least 3 check-ins to say anything. */
export function cravingPatterns(list: Craving[]): string[] {
  if (list.length < 3) return [];
  const out: string[] = [];
  const count = <T extends string>(xs: T[]) => xs.reduce<Record<string, number>>((a, x) => ((a[x] = (a[x] ?? 0) + 1), a), {});
  const top = (r: Record<string, number>) => Object.entries(r).sort((a, b) => b[1] - a[1])[0];

  const [time, tn] = top(count(list.map((c) => bucket(new Date(c.at).getHours()))));
  out.push(`${tn} of your ${list.length} cravings came in the ${time}. Put your snack right before then.`);

  const lowSleep = list.filter((c) => c.sleep < 6).length;
  if (lowSleep / list.length >= 0.4) out.push(`${lowSleep} of ${list.length} cravings followed under 6 hours of sleep. Sleep is a lever here.`);

  const stressed = list.filter((c) => c.stress >= 4).length;
  if (stressed / list.length >= 0.4) out.push(`${stressed} of ${list.length} cravings came with high stress, not hunger.`);

  const [want] = top(count(list.map((c) => c.want)));
  out.push(`You most often want something ${want.toLowerCase()}. Your plan already has a daily treat for that.`);
  return out;
}
