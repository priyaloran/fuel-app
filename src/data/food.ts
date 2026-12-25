import { MEALS } from '@/data/plan';

// Little 3D food pictures (Microsoft Fluent Emoji, MIT licence).
export const FOOD = {
  oats: require('../../assets/food/oats.png'),
  eggtoast: require('../../assets/food/eggtoast.png'),
  teriyaki: require('../../assets/food/teriyaki.png'),
  burrito: require('../../assets/food/burrito.png'),
  tunawrap: require('../../assets/food/tunawrap.png'),
  yogbowl: require('../../assets/food/yogbowl.png'),
  applecott: require('../../assets/food/applecott.png'),
  shake: require('../../assets/food/shake.png'),
  salmon: require('../../assets/food/salmon.png'),
  stirfry: require('../../assets/food/stirfry.png'),
  bolognese: require('../../assets/food/bolognese.png'),
  fajita: require('../../assets/food/fajita.png'),
  choc: require('../../assets/food/choc.png'),
  flex: require('../../assets/food/flex.png'),
  water: require('../../assets/food/water.png'),
  pill: require('../../assets/food/pill.png'),
  workout: require('../../assets/food/workout.png'),
  ownmeal: require('../../assets/food/ownmeal.png'),
  sparkles: require('../../assets/food/sparkles.png'),
  mood: require('../../assets/food/mood.png'),
  pancakes: require('../../assets/food/pancakes.png'),
  brekburrito: require('../../assets/food/brekburrito.png'),
  smoothie: require('../../assets/food/smoothie.png'),
  salmonbowl: require('../../assets/food/salmonbowl.png'),
  caesar: require('../../assets/food/caesar.png'),
  friedrice: require('../../assets/food/friedrice.png'),
  meatballs: require('../../assets/food/meatballs.png'),
  tunabites: require('../../assets/food/tunabites.png'),
  eggsapple: require('../../assets/food/eggsapple.png'),
  chocyog: require('../../assets/food/chocyog.png'),
  tea: require('../../assets/food/tea.png'),
  popcorn: require('../../assets/food/popcorn.png'),
  eatout: require('../../assets/food/eatout.png'),
  travel: require('../../assets/food/travel.png'),
  party: require('../../assets/food/party.png'),
  notime: require('../../assets/food/notime.png'),
  missing: require('../../assets/food/missing.png'),
  sick: require('../../assets/food/sick.png'),
  hungry: require('../../assets/food/hungry.png'),
  work: require('../../assets/food/work.png'),
  date: require('../../assets/food/date.png'),
  idea: require('../../assets/food/idea.png'),
  ricecake: require('../../assets/food/ricecake.png'),
  nicecream: require('../../assets/food/nicecream.png'),
  chickpeawrap: require('../../assets/food/chickpeawrap.png'),
  lentilbolo: require('../../assets/food/lentilbolo.png'),
  tofustirfry: require('../../assets/food/tofustirfry.png'),
  goal: require('../../assets/food/goal.png'),
  clock: require('../../assets/food/clock.png'),
  wave: require('../../assets/food/wave.png'),
  tofuscramble: require('../../assets/food/tofuscramble.png'),
  hummus: require('../../assets/food/hummus.png'),
  plant: require('../../assets/food/plant.png'),
  plantoats: require('../../assets/food/oats.png'),
} as const;

export type FoodKey = keyof typeof FOOD;
export const foodPic = (id: string) => {
  if (id in FOOD) return FOOD[id as FoodKey];
  // Your own and AI recipes carry the picture you picked.
  const pic = MEALS.find((m) => m.id === id)?.pic;
  return FOOD[(pic && pic in FOOD ? pic : 'ownmeal') as FoodKey];
};

/** Pictures you can pick for your own recipes. */
export const RECIPE_PICS = ['oats', 'pancakes', 'eggtoast', 'smoothie', 'yogbowl', 'burrito', 'tunawrap', 'salmonbowl', 'caesar', 'stirfry', 'teriyaki', 'bolognese', 'friedrice', 'fajita', 'tofustirfry', 'hummus', 'shake', 'choc', 'nicecream', 'popcorn'];
