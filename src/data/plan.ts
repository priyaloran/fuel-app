// Meal plan data. Macros are computed from ingredients so every day adds up honestly.
// Values per `per` units: [kcal, protein g, carbs g, fat g]. Standard nutrition values; brands vary a little.

export type Macros = { kcal: number; p: number; c: number; f: number };
export type Slot = 'breakfast' | 'lunch' | 'snack' | 'dinner' | 'treat';

type Ingredient = { name: string; per: number; unit: string; m: [number, number, number, number] };

const ING: Record<string, Ingredient> = {
  oats: { name: 'Rolled oats', per: 100, unit: 'g', m: [379, 13, 68, 6.5] },
  whey: { name: 'Whey protein', per: 1, unit: 'scoop', m: [120, 24, 3, 1.5] },
  yog: { name: 'Nonfat Greek yogurt', per: 100, unit: 'g', m: [59, 10.3, 3.6, 0.4] },
  berries: { name: 'Frozen mixed berries', per: 100, unit: 'g', m: [50, 0.7, 12, 0.3] },
  chia: { name: 'Chia seeds', per: 1, unit: 'tbsp', m: [58, 2, 5, 3.7] },
  egg: { name: 'Eggs', per: 1, unit: '', m: [72, 6.3, 0.4, 4.8] },
  ewhite: { name: 'Liquid egg whites', per: 100, unit: 'g', m: [52, 11, 0.7, 0.2] },
  bread: { name: 'Whole grain bread', per: 1, unit: 'slice', m: [100, 5, 18, 1.5] },
  avo: { name: 'Avocado', per: 100, unit: 'g', m: [160, 2, 8.5, 14.7] },
  spinach: { name: 'Baby spinach', per: 100, unit: 'g', m: [23, 2.9, 3.6, 0.4] },
  chicken: { name: 'Chicken breast', per: 100, unit: 'g', m: [120, 22.5, 0, 2.6] },
  rice: { name: 'Cooked jasmine rice', per: 100, unit: 'g', m: [130, 2.7, 28, 0.3] },
  broc: { name: 'Broccoli', per: 100, unit: 'g', m: [34, 2.8, 7, 0.4] },
  oil: { name: 'Olive oil', per: 1, unit: 'tbsp', m: [119, 0, 0, 13.5] },
  soy: { name: 'Low-sodium soy sauce', per: 1, unit: 'tbsp', m: [10, 1, 1, 0] },
  turkey: { name: 'Ground turkey 93%', per: 100, unit: 'g', m: [150, 19, 0, 8] },
  beans: { name: 'Black beans', per: 100, unit: 'g', m: [91, 6, 16, 0.3] },
  salsa: { name: 'Salsa', per: 100, unit: 'g', m: [36, 1.5, 7, 0.2] },
  greens: { name: 'Mixed greens', per: 100, unit: 'g', m: [20, 1.5, 3.5, 0.2] },
  tuna: { name: 'Tuna in water', per: 100, unit: 'g', m: [116, 26, 0, 1] },
  mayo: { name: 'Light mayo', per: 1, unit: 'tbsp', m: [35, 0, 1, 3.5] },
  tort: { name: 'Whole wheat tortilla', per: 1, unit: '', m: [130, 4, 22, 3.5] },
  cuke: { name: 'Cucumber', per: 100, unit: 'g', m: [15, 0.7, 3.6, 0.1] },
  apple: { name: 'Apple', per: 1, unit: '', m: [95, 0.5, 25, 0.3] },
  honey: { name: 'Honey', per: 1, unit: 'tsp', m: [21, 0, 5.7, 0] },
  pb: { name: 'Peanut butter', per: 1, unit: 'tbsp', m: [95, 3.5, 3.5, 8] },
  cott: { name: 'Low-fat cottage cheese', per: 100, unit: 'g', m: [84, 11, 4.3, 2.3] },
  banana: { name: 'Banana', per: 1, unit: '', m: [105, 1.3, 27, 0.4] },
  salmon: { name: 'Salmon', per: 100, unit: 'g', m: [208, 20, 0, 13] },
  sweetp: { name: 'Sweet potato', per: 100, unit: 'g', m: [86, 1.6, 20, 0.1] },
  shrimp: { name: 'Shrimp', per: 100, unit: 'g', m: [85, 20, 0, 0.5] },
  stirveg: { name: 'Stir-fry vegetables', per: 100, unit: 'g', m: [40, 2, 7, 0.3] },
  pasta: { name: 'Whole wheat pasta (dry)', per: 100, unit: 'g', m: [350, 14, 70, 2.5] },
  marinara: { name: 'Marinara', per: 100, unit: 'g', m: [50, 1.5, 8, 1.5] },
  mozz: { name: 'Part-skim mozzarella', per: 100, unit: 'g', m: [280, 24, 3, 18] },
  pepper: { name: 'Bell pepper', per: 1, unit: '', m: [30, 1, 7, 0.3] },
  choc: { name: 'Dark chocolate 70%', per: 10, unit: 'g', m: [60, 0.8, 4.6, 4.3] },
};

export type Meal = {
  id: string;
  name: string;
  slot: Slot;
  minutes: number;
  icon: string; // SF Symbol name
  items: [keyof typeof ING, number][];
  steps: string[];
  fixed?: Macros; // for meals without a recipe (flex meal)
};

export const MEALS: Meal[] = [
  { id: 'oats', name: 'Protein overnight oats', slot: 'breakfast', minutes: 5, icon: 'takeoutbag.and.cup.and.straw.fill',
    items: [['oats', 50], ['whey', 1], ['yog', 100], ['berries', 100], ['chia', 1]],
    steps: ['Stir oats, whey, yogurt, chia and a splash of water in a jar.', 'Top with berries, lid on, fridge overnight.', 'Make 3 jars on Sunday.'] },
  { id: 'eggtoast', name: 'Eggs and avocado toast', slot: 'breakfast', minutes: 10, icon: 'frying.pan.fill',
    items: [['egg', 2], ['ewhite', 100], ['bread', 2], ['avo', 50], ['spinach', 30]],
    steps: ['Scramble eggs and egg whites with the spinach.', 'Toast the bread, mash avocado on top.', 'Pile the eggs on and season.'] },
  { id: 'teriyaki', name: 'Chicken teriyaki rice bowl', slot: 'lunch', minutes: 5, icon: 'bowl.fill',
    items: [['chicken', 150], ['rice', 150], ['broc', 100], ['oil', 0.5], ['soy', 1]],
    steps: ['Use chicken and rice batch-cooked on Sunday.', 'Microwave with broccoli for 2 minutes.', 'Drizzle soy sauce.'] },
  { id: 'burrito', name: 'Turkey burrito bowl', slot: 'lunch', minutes: 10, icon: 'bowl.fill',
    items: [['turkey', 150], ['rice', 120], ['beans', 60], ['salsa', 50], ['greens', 50], ['avo', 40]],
    steps: ['Brown the turkey with taco seasoning.', 'Layer greens, rice, beans and turkey.', 'Top with salsa and avocado.'] },
  { id: 'tunawrap', name: 'Tuna crunch wrap + apple', slot: 'lunch', minutes: 5, icon: 'fish.fill',
    items: [['tuna', 120], ['mayo', 1], ['tort', 1], ['cuke', 50], ['greens', 30], ['apple', 1]],
    steps: ['Mix tuna with light mayo, salt and pepper.', 'Fill the tortilla with greens, cucumber and tuna.', 'Roll tight, apple on the side.'] },
  { id: 'yogbowl', name: 'Greek yogurt, berries, peanut butter', slot: 'snack', minutes: 2, icon: 'cup.and.saucer.fill',
    items: [['yog', 200], ['berries', 80], ['honey', 1], ['pb', 1]], steps: ['Bowl, yogurt, berries, peanut butter swirl, honey.'] },
  { id: 'applecott', name: 'Apple, peanut butter, cottage cheese', slot: 'snack', minutes: 2, icon: 'carrot.fill',
    items: [['apple', 1], ['pb', 1], ['cott', 150]], steps: ['Slice the apple, dip in peanut butter, cottage cheese on the side.'] },
  { id: 'shake', name: 'Banana protein shake', slot: 'snack', minutes: 2, icon: 'bolt.fill',
    items: [['banana', 1], ['whey', 1]], steps: ['Blend banana, whey, ice and water. Drink before the gym.'] },
  { id: 'salmon', name: 'Sheet-pan salmon and sweet potato', slot: 'dinner', minutes: 25, icon: 'flame.fill',
    items: [['salmon', 130], ['sweetp', 200], ['broc', 150], ['oil', 0.5]],
    steps: ['Oven to 425°F. Cube sweet potato, toss with oil, roast 10 minutes.', 'Add salmon and broccoli to the tray.', 'Roast 12 to 14 more minutes.'] },
  { id: 'stirfry', name: 'Shrimp stir-fry with rice', slot: 'dinner', minutes: 15, icon: 'flame.fill',
    items: [['shrimp', 180], ['stirveg', 200], ['rice', 150], ['soy', 1], ['oil', 0.5]],
    steps: ['Heat oil, cook frozen veg 5 minutes.', 'Add shrimp, cook until pink, 3 to 4 minutes.', 'Soy sauce, serve over rice.'] },
  { id: 'bolognese', name: 'Turkey bolognese pasta', slot: 'dinner', minutes: 20, icon: 'fork.knife',
    items: [['pasta', 75], ['turkey', 120], ['marinara', 120], ['spinach', 50], ['mozz', 20]],
    steps: ['Boil pasta.', 'Brown turkey, add marinara and spinach, simmer 5 minutes.', 'Toss with pasta, top with mozzarella.'] },
  { id: 'fajita', name: 'Chicken fajita tacos', slot: 'dinner', minutes: 20, icon: 'fork.knife',
    items: [['chicken', 150], ['tort', 2], ['pepper', 1], ['salsa', 40], ['avo', 30]],
    steps: ['Slice chicken and pepper, season with fajita spice.', 'Sear 6 to 8 minutes.', 'Fill warm tortillas, top with salsa and avocado.'] },
  { id: 'choc', name: 'Dark chocolate, 2 squares', slot: 'treat', minutes: 0, icon: 'heart.fill',
    items: [['choc', 20]], steps: ['Eat slowly. It is part of the plan.'] },
  { id: 'flex', name: 'Planned flex meal out', slot: 'dinner', minutes: 0, icon: 'sparkles',
    items: [], fixed: { kcal: 850, p: 40, c: 90, f: 35 },
    steps: ['Pick the place and the order earlier in the day.', 'Eat it slowly and enjoy it.', 'Tomorrow is a normal day. No making up for it.'] },
];

export const mealById = (id: string) => MEALS.find((m) => m.id === id)!;

export function macrosOf(meal: Meal): Macros {
  if (meal.fixed) return meal.fixed;
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const [k, q] of meal.items) {
    const i = ING[k];
    const r = q / i.per;
    t.kcal += r * i.m[0];
    t.p += r * i.m[1];
    t.c += r * i.m[2];
    t.f += r * i.m[3];
  }
  return { kcal: Math.round(t.kcal), p: Math.round(t.p), c: Math.round(t.c), f: Math.round(t.f) };
}

export function sum(list: Macros[]): Macros {
  return list.reduce((a, m) => ({ kcal: a.kcal + m.kcal, p: a.p + m.p, c: a.c + m.c, f: a.f + m.f }), { kcal: 0, p: 0, c: 0, f: 0 });
}

export const SLOT_TIME: Record<Slot, string> = { breakfast: '7:30 AM', lunch: '12:30 PM', snack: '3:30 PM', dinner: '7:00 PM', treat: 'Evening' };
export const SLOT_LABEL: Record<Slot, string> = { breakfast: 'Breakfast', lunch: 'Lunch', snack: 'Snack', dinner: 'Dinner', treat: 'Treat' };

export type Day = { name: string; short: string; training: string; meals: string[] };

// Monday first.
export const WEEK: Day[] = [
  { name: 'Monday', short: 'M', training: 'Strength + 40 min stairs', meals: ['oats', 'teriyaki', 'shake', 'salmon', 'choc'] },
  { name: 'Tuesday', short: 'T', training: 'Strength + 40 min stairs', meals: ['eggtoast', 'burrito', 'yogbowl', 'stirfry', 'choc'] },
  { name: 'Wednesday', short: 'W', training: 'Strength + 40 min stairs', meals: ['oats', 'teriyaki', 'applecott', 'bolognese', 'choc'] },
  { name: 'Thursday', short: 'T', training: 'Strength + 40 min stairs', meals: ['eggtoast', 'tunawrap', 'shake', 'fajita', 'choc'] },
  { name: 'Friday', short: 'F', training: 'Strength + 40 min stairs', meals: ['oats', 'burrito', 'yogbowl', 'stirfry', 'choc'] },
  { name: 'Saturday', short: 'S', training: 'Strength + 40 min stairs', meals: ['eggtoast', 'teriyaki', 'applecott', 'bolognese', 'choc'] },
  { name: 'Sunday', short: 'S', training: 'Rest day + 45 min meal prep', meals: ['oats', 'tunawrap', 'flex'] },
];

export const dayIndex = (d = new Date()) => (d.getDay() + 6) % 7;
export const dayTotals = (day: Day) => sum(day.meals.map((id) => macrosOf(mealById(id))));

export const DEFAULT_TARGETS: Macros = { kcal: 1900, p: 135, c: 200, f: 60 };

export type GroceryItem = { id: string; aisle: string; name: string; amount: string; staple?: boolean };

export const GROCERY: GroceryItem[] = [
  ['Produce', 'Broccoli florets', '1 lb'], ['Produce', 'Baby spinach', '10 oz bag'], ['Produce', 'Mixed salad greens', '5 to 6 oz box'],
  ['Produce', 'Avocados', '2'], ['Produce', 'Sweet potato', '1 large'], ['Produce', 'Bell pepper', '1'], ['Produce', 'Cucumber', '1'],
  ['Produce', 'Apples', '4'], ['Produce', 'Bananas', '2'],
  ['Meat and fish', 'Chicken breast', '1.3 lb'], ['Meat and fish', 'Ground turkey 93%', '2 × 1 lb packs'], ['Meat and fish', 'Salmon fillet', '1 (about 5 oz)'],
  ['Frozen', 'Peeled shrimp', '1 lb bag'], ['Frozen', 'Stir-fry vegetables', '16 oz bag'], ['Frozen', 'Mixed berries', '20 oz bag'],
  ['Dairy and eggs', 'Nonfat Greek yogurt', '32 oz tub'], ['Dairy and eggs', 'Low-fat cottage cheese', '16 oz tub'],
  ['Dairy and eggs', 'Liquid egg whites', '16 oz carton'], ['Dairy and eggs', 'Eggs', 'half dozen'], ['Dairy and eggs', 'Shredded part-skim mozzarella', 'small bag'],
  ['Bakery', 'Whole grain bread', '1 loaf'], ['Bakery', 'Whole wheat tortillas', '1 pack'],
  ['Pantry', 'Microwave jasmine rice', '4 pouches'], ['Pantry', 'Tuna in water', '2 cans'], ['Pantry', 'Black beans', '1 can'],
  ['Pantry', 'Whole wheat pasta', '1 box'], ['Pantry', 'Marinara sauce', '1 jar'], ['Pantry', 'Salsa', '1 jar'], ['Pantry', 'Dark chocolate 70%', '1 to 2 bars'],
  ['Staples', 'Rolled oats', 'check'], ['Staples', 'Whey protein', 'check'], ['Staples', 'Chia seeds', 'check'], ['Staples', 'Peanut butter', 'check'],
  ['Staples', 'Honey', 'check'], ['Staples', 'Light mayo', 'check'], ['Staples', 'Low-sodium soy sauce', 'check'], ['Staples', 'Olive oil', 'check'],
].map(([aisle, name, amount]) => ({ id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), aisle, name, amount, staple: aisle === 'Staples' }));

export const AISLE_ICON: Record<string, string> = {
  Produce: 'leaf.fill', 'Meat and fish': 'fish.fill', Frozen: 'snowflake', 'Dairy and eggs': 'oval.portrait.fill',
  Bakery: 'birthday.cake.fill', Pantry: 'cabinet.fill', Staples: 'checklist',
};

/** Same-slot meal whose calories are closest to the one being swapped out. */
export function swapOptions(mealId: string): Meal[] {
  const cur = mealById(mealId);
  const k = macrosOf(cur).kcal;
  return MEALS.filter((m) => m.slot === cur.slot && m.id !== cur.id && !m.fixed)
    .sort((a, b) => Math.abs(macrosOf(a).kcal - k) - Math.abs(macrosOf(b).kcal - k));
}

export function ingredientLabel(key: string, qty: number) {
  const i = ING[key];
  if (!i) return key;
  const unit = i.unit === 'g' ? ' g' : i.unit ? ` ${i.unit}${qty > 1 && i.unit !== 'g' ? 's' : ''}` : '';
  return `${i.name}, ${qty}${unit}`;
}
