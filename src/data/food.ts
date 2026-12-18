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
} as const;

export type FoodKey = keyof typeof FOOD;
export const foodPic = (id: string) => FOOD[(id in FOOD ? id : 'ownmeal') as FoodKey];
