// The grocery list is built from the week's meals, so it changes when the plan changes.
import { ING, mealById } from '@/data/plan';

export const AISLES = ['Produce', 'Protein', 'Dairy & eggs', 'Bakery', 'Pantry', 'Frozen', 'Staples'] as const;
export type Aisle = (typeof AISLES)[number];

type Shop = { aisle: Aisle; pic: string; label?: string; amount: (q: number) => string };

const lb = (g: number) => (g >= 300 ? `${(g / 453.6).toFixed(1)} lb` : `${Math.ceil(g / 10) * 10} g`);
const count = (word: string, plural = `${word}s`) => (q: number) => `${Math.ceil(q)} ${Math.ceil(q) === 1 ? word : plural}`;
const packs = (size: number, word: string) => (q: number) => `${Math.max(1, Math.ceil(q / size))} ${word}${Math.ceil(q / size) > 1 ? 's' : ''}`;
const have = () => 'check';

// How each ingredient is bought: which aisle, which picture and how much to grab.
const SHOP: Record<string, Shop> = {
  broc: { aisle: 'Produce', pic: 'broccoli', amount: lb },
  spinach: { aisle: 'Produce', pic: 'greens', amount: packs(284, 'bag') },
  greens: { aisle: 'Produce', pic: 'greens', label: 'Mixed greens', amount: packs(150, 'box') },
  avo: { aisle: 'Produce', pic: 'avocado', label: 'Avocados', amount: (g) => `${Math.ceil(g / 150)}` },
  sweetp: { aisle: 'Produce', pic: 'sweetpotato', label: 'Sweet potatoes', amount: (g) => `${Math.ceil(g / 250)}` },
  pepper: { aisle: 'Produce', pic: 'pepper', label: 'Bell peppers', amount: (q) => `${Math.ceil(q)}` },
  cuke: { aisle: 'Produce', pic: 'cucumber', label: 'Cucumbers', amount: (g) => `${Math.ceil(g / 300)}` },
  apple: { aisle: 'Produce', pic: 'apple', label: 'Apples', amount: (q) => `${Math.ceil(q)}` },
  banana: { aisle: 'Produce', pic: 'banana', label: 'Bananas', amount: (q) => `${Math.ceil(q)}` },
  chicken: { aisle: 'Protein', pic: 'chicken', amount: lb },
  turkey: { aisle: 'Protein', pic: 'meat', label: 'Ground turkey 93%', amount: packs(454, 'pack') },
  salmon: { aisle: 'Protein', pic: 'fish', label: 'Salmon fillets', amount: lb },
  tuna: { aisle: 'Pantry', pic: 'can', label: 'Tuna in water', amount: packs(140, 'can') },
  shrimp: { aisle: 'Frozen', pic: 'shrimp', label: 'Peeled shrimp', amount: lb },
  stirveg: { aisle: 'Frozen', pic: 'carrot', label: 'Stir-fry vegetables', amount: packs(454, 'bag') },
  berries: { aisle: 'Frozen', pic: 'berries', label: 'Mixed berries', amount: packs(567, 'bag') },
  yog: { aisle: 'Dairy & eggs', pic: 'milk', label: 'Nonfat Greek yogurt', amount: packs(907, 'tub') },
  cott: { aisle: 'Dairy & eggs', pic: 'cheese', label: 'Cottage cheese', amount: packs(454, 'tub') },
  ewhite: { aisle: 'Dairy & eggs', pic: 'egg', label: 'Liquid egg whites', amount: packs(454, 'carton') },
  egg: { aisle: 'Dairy & eggs', pic: 'egg', label: 'Eggs', amount: count('egg') },
  mozz: { aisle: 'Dairy & eggs', pic: 'cheese', label: 'Shredded mozzarella', amount: packs(227, 'bag') },
  bread: { aisle: 'Bakery', pic: 'bread', label: 'Whole grain bread', amount: packs(20, 'loaf') },
  tort: { aisle: 'Bakery', pic: 'tortilla', label: 'Whole wheat tortillas', amount: packs(8, 'pack') },
  rice: { aisle: 'Pantry', pic: 'rice', label: 'Microwave jasmine rice', amount: packs(250, 'pouch') },
  beans: { aisle: 'Pantry', pic: 'beans', amount: packs(250, 'can') },
  pasta: { aisle: 'Pantry', pic: 'pasta', label: 'Whole wheat pasta', amount: packs(454, 'box') },
  marinara: { aisle: 'Pantry', pic: 'tomato', amount: packs(680, 'jar') },
  salsa: { aisle: 'Pantry', pic: 'salsa', amount: packs(450, 'jar') },
  tofu: { aisle: 'Protein', pic: 'cheese', label: 'Extra-firm tofu', amount: packs(400, 'block') },
  chickpeas: { aisle: 'Pantry', pic: 'beans', amount: packs(250, 'can') },
  lentils: { aisle: 'Pantry', pic: 'beans', label: 'Lentils (pouch or can)', amount: packs(250, 'pack') },
  hummus: { aisle: 'Dairy & eggs', pic: 'beans', amount: packs(280, 'tub') },
  carrot: { aisle: 'Produce', pic: 'carrot', label: 'Carrots', amount: lb },
  soymilk: { aisle: 'Dairy & eggs', pic: 'milk', label: 'Unsweetened soy milk', amount: packs(1890, 'carton') },
  plantpro: { aisle: 'Staples', pic: 'whey', label: 'Plant protein powder', amount: have },
  choc: { aisle: 'Pantry', pic: 'chocolate', label: 'Dark chocolate 70%', amount: packs(100, 'bar') },
  oats: { aisle: 'Staples', pic: 'oats', label: 'Rolled oats', amount: have },
  whey: { aisle: 'Staples', pic: 'whey', label: 'Whey protein', amount: have },
  chia: { aisle: 'Staples', pic: 'seeds', label: 'Chia seeds', amount: have },
  pb: { aisle: 'Staples', pic: 'peanuts', label: 'Peanut butter', amount: have },
  honey: { aisle: 'Staples', pic: 'honey', amount: have },
  mayo: { aisle: 'Staples', pic: 'mayo', label: 'Light mayo', amount: have },
  soy: { aisle: 'Staples', pic: 'soy', label: 'Soy sauce', amount: have },
  oil: { aisle: 'Staples', pic: 'olive', label: 'Olive oil', amount: have },
};

export type GroceryItem = { key: string; name: string; aisle: Aisle; pic: string; amount: string; staple: boolean };

/** Shopping list for a week of meal ids (one list of ids per day). */
/** Shopping list for a week of meals. `portions` gives each day's portion size (1 = recipe as written). */
export function groceryFor(week: string[][], portions: number[] = []): GroceryItem[] {
  const total: Record<string, number> = {};
  week.forEach((day, d) => {
    const x = portions[d] ?? 1;
    for (const id of day) for (const [k, q] of mealById(id).items) total[k] = (total[k] ?? 0) + q * x;
  });
  return Object.entries(total)
    .map(([key, q]) => {
      const shop = SHOP[key] ?? { aisle: 'Pantry' as Aisle, pic: 'can', amount: () => '' };
      return { key, name: shop.label ?? ING[key]?.name ?? key, aisle: shop.aisle, pic: shop.pic, amount: shop.amount(q), staple: shop.aisle === 'Staples' };
    })
    .sort((a, b) => AISLES.indexOf(a.aisle) - AISLES.indexOf(b.aisle) || a.name.localeCompare(b.name));
}

export const ING_PIC: Record<string, number> = {
  broccoli: require('../../assets/ing/broccoli.png'),
  greens: require('../../assets/ing/greens.png'),
  avocado: require('../../assets/ing/avocado.png'),
  sweetpotato: require('../../assets/ing/sweetpotato.png'),
  pepper: require('../../assets/ing/pepper.png'),
  cucumber: require('../../assets/ing/cucumber.png'),
  apple: require('../../assets/ing/apple.png'),
  banana: require('../../assets/ing/banana.png'),
  chicken: require('../../assets/ing/chicken.png'),
  meat: require('../../assets/ing/meat.png'),
  fish: require('../../assets/ing/fish.png'),
  shrimp: require('../../assets/ing/shrimp.png'),
  berries: require('../../assets/ing/berries.png'),
  milk: require('../../assets/ing/milk.png'),
  egg: require('../../assets/ing/egg.png'),
  cheese: require('../../assets/ing/cheese.png'),
  bread: require('../../assets/ing/bread.png'),
  tortilla: require('../../assets/ing/tortilla.png'),
  rice: require('../../assets/ing/rice.png'),
  can: require('../../assets/ing/can.png'),
  pasta: require('../../assets/ing/pasta.png'),
  tomato: require('../../assets/ing/tomato.png'),
  salsa: require('../../assets/ing/salsa.png'),
  chocolate: require('../../assets/ing/chocolate.png'),
  peanuts: require('../../assets/ing/peanuts.png'),
  honey: require('../../assets/ing/honey.png'),
  seeds: require('../../assets/ing/seeds.png'),
  olive: require('../../assets/ing/olive.png'),
  mayo: require('../../assets/ing/mayo.png'),
  carrot: require('../../assets/ing/carrot.png'),
  beans: require('../../assets/ing/beans.png'),
  oats: require('../../assets/ing/oats.png'),
  soy: require('../../assets/ing/soy.png'),
  whey: require('../../assets/ing/whey.png'),
};

export const AISLE_PIC: Record<Aisle, string> = {
  Produce: 'broccoli', Protein: 'chicken', 'Dairy & eggs': 'egg', Bakery: 'bread', Pantry: 'can', Frozen: 'shrimp', Staples: 'olive',
};
