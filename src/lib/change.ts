// "Change of plans": when the planned meal can't happen, what to do instead.
// Rule-based today; the AI coach will make these personal once it has a server.
import { MEALS, macrosOf, mealById, type Macros, type Slot } from '@/data/plan';

export type Reason = { id: string; label: string; pic: string; blurb: string };

export const REASONS: Reason[] = [
  { id: 'eatout', label: 'Eating out', pic: 'eatout', blurb: 'Find a dish that fits' },
  { id: 'travel', label: 'Traveling', pic: 'travel', blurb: 'Plan food for the trip' },
  { id: 'party', label: 'Party or event', pic: 'party', blurb: 'Enjoy it, stay steady' },
  { id: 'notime', label: 'No time to cook', pic: 'notime', blurb: 'Under 5 minutes' },
  { id: 'missing', label: 'Missing groceries', pic: 'missing', blurb: 'Pantry swaps' },
  { id: 'work', label: 'Late at work', pic: 'work', blurb: 'Fast dinner plan' },
  { id: 'date', label: 'Date night', pic: 'date', blurb: 'Make it the flex meal' },
  { id: 'sick', label: 'Not hungry or sick', pic: 'sick', blurb: 'Gentle, smaller meals' },
  { id: 'hungry', label: 'Extra hungry', pic: 'hungry', blurb: 'Big training day' },
];

export type Dish = Macros & { name: string; order: string };

export const CUISINES: Record<string, Dish[]> = {
  Mexican: [
    { name: 'Chicken burrito bowl', order: 'Double chicken, rice, black beans, fajita veg, salsa, lettuce. Skip sour cream and queso.', kcal: 640, p: 60, c: 70, f: 14 },
    { name: 'Chicken soft tacos', order: '3 corn tortillas, grilled chicken, pico, a little guac.', kcal: 520, p: 38, c: 48, f: 18 },
  ],
  Japanese: [
    { name: 'Sashimi + rice + miso', order: '8 to 10 pieces of sashimi, a bowl of rice, miso soup, edamame.', kcal: 560, p: 48, c: 65, f: 10 },
    { name: 'Chicken teriyaki bento', order: 'Ask for sauce on the side, extra veg instead of tempura.', kcal: 650, p: 42, c: 80, f: 14 },
  ],
  Italian: [
    { name: 'Grilled fish or chicken plate', order: 'With roasted veg and a side salad. Bread: one piece, enjoy it.', kcal: 550, p: 45, c: 30, f: 24 },
    { name: 'Half pasta + side protein', order: 'Tomato-based pasta, half portion (box the rest), add grilled chicken.', kcal: 620, p: 40, c: 70, f: 16 },
  ],
  American: [
    { name: 'Grilled chicken sandwich', order: 'Grilled not fried, side salad or fruit instead of fries.', kcal: 560, p: 42, c: 50, f: 18 },
    { name: 'Burger, no regrets', order: 'Single patty, lettuce wrap or half the bun, side salad.', kcal: 600, p: 35, c: 25, f: 36 },
  ],
  Asian: [
    { name: 'Chicken and broccoli', order: 'Steamed or light sauce on the side, steamed rice.', kcal: 520, p: 40, c: 60, f: 10 },
    { name: 'Poke bowl', order: 'Double protein, half rice half greens, light sauce, no crispy toppings.', kcal: 580, p: 45, c: 55, f: 16 },
  ],
  Mediterranean: [
    { name: 'Chicken shawarma plate', order: 'Chicken, rice or salad base, hummus, veg, garlic sauce on the side.', kcal: 650, p: 48, c: 55, f: 24 },
    { name: 'Greek salad + souvlaki', order: 'Two skewers, feta light, dressing on the side, pita on the side.', kcal: 520, p: 44, c: 30, f: 24 },
  ],
  'Fast food': [
    { name: 'Grilled chicken nuggets + fruit', order: '12-count grilled nuggets, fruit cup, diet drink.', kcal: 330, p: 40, c: 20, f: 8 },
    { name: 'Breakfast egg sandwich', order: 'Egg white or egg muffin, skip the hash brown.', kcal: 300, p: 18, c: 30, f: 12 },
  ],
};

export const mapsUrl = (cuisine: string, area: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`healthy ${cuisine.toLowerCase()} food near ${area}`)}`;

export type TripInfo = { when: string; length: string; part: string; how: string };

export function travelTips(t: TripInfo): { title: string; tips: string[] }[] {
  const out: { title: string; tips: string[] }[] = [];
  const pack = ['2 protein bars or a protein shake', 'Apples or bananas', 'A bag of nuts (one handful = one serving)', 'An empty water bottle to refill'];
  if (t.part === 'Morning' || t.part === 'All day') pack.unshift('An overnight oats jar for breakfast');
  if (t.how === 'Car') pack.push('Tuna or chicken packets and wraps for lunch');
  out.push({ title: 'Pack before you go', tips: pack });

  const onTheWay: Record<string, string[]> = {
    Plane: ['Airport: Starbucks egg bites or protein box, or a grab-and-go salad with chicken.', 'Skip the pastries at the gate; eat your packed snack instead.', 'Drink a full bottle of water on the flight.'],
    Car: ['Gas stations: Greek yogurt, string cheese, jerky, hard-boiled eggs, bananas.', 'Fast food stop: grilled chicken option plus fruit.', 'Stop and walk 5 minutes every 2 hours.'],
    Train: ['Bring a packed meal; station food is mostly pastries.', 'Café car: pick a sandwich with protein and skip the chips.'],
    Bus: ['Pack everything; stops are short and options are thin.', 'Eat your protein snack halfway.'],
  };
  out.push({ title: `On the ${t.how.toLowerCase()}`, tips: onTheWay[t.how] ?? onTheWay.Car });

  if (t.length !== 'A few hours') {
    out.push({
      title: 'While you’re away',
      tips: [
        'Hotel breakfast: eggs, Greek yogurt, fruit, one piece of toast.',
        'Aim for protein at every meal and one planned treat a day.',
        'Pick one restaurant meal a day as the bigger one; keep the others simple.',
        'Walk the new city. Steps count.',
        ...(t.length === '5+ days' ? ['Find a grocery store on day one for yogurt, fruit and ready-cooked chicken.'] : []),
      ],
    });
  }
  out.push({ title: 'When you get back', tips: ['Back to your normal plan the next day. No making up for anything.'] });
  return out;
}

/** A quick fix for the simpler reasons: a tip and a catalog meal to swap in for that slot. */
export function quickFix(reason: string, slot: Slot, avoid: (id: string) => boolean): { tip: string; swap: string | null } {
  const same = MEALS.filter((m) => m.slot === slot && !m.fixed && !avoid(m.id));
  const by = (f: (a: (typeof MEALS)[number], b: (typeof MEALS)[number]) => number) => [...same].sort(f)[0]?.id ?? null;
  switch (reason) {
    case 'notime':
      return { tip: 'Here’s the fastest meal for that slot. Batch-cook protein on Sunday so this is always 5 minutes.', swap: by((a, b) => a.minutes - b.minutes) };
    case 'missing':
      return { tip: 'Pantry swap that keeps the protein: canned tuna, eggs, oats and rice cover almost anything.', swap: same.find((m) => m.items.some(([k]) => k === 'tuna' || k === 'egg' || k === 'oats'))?.id ?? null };
    case 'sick':
      return { tip: 'Eat smaller and gentler. Protein first, then fluids. Calories can dip a little today, that’s fine.', swap: by((a, b) => macrosOf(a).kcal - macrosOf(b).kcal) };
    case 'hungry':
      return { tip: 'Big training days need more. Have the most filling option and add an extra snack. This isn’t going off plan.', swap: by((a, b) => macrosOf(b).p - macrosOf(a).p) };
    case 'work':
      return { tip: 'Eat your snack at 4 PM so you’re not starving at 8. Make-ahead or the fastest option tonight.', swap: by((a, b) => a.minutes - b.minutes) };
    case 'party':
      return { tip: 'Eat a protein-heavy meal before you go. At the party: one plate, slowly, and alternate drinks with water. Tomorrow is a normal day.', swap: 'flex' };
    case 'date':
      return { tip: 'Make it tonight’s flex meal. Order what you want, eat slowly, enjoy it. No catching up tomorrow.', swap: 'flex' };
    default:
      return { tip: '', swap: null };
  }
}

export const slotOf = (id: string) => mealById(id).slot;
