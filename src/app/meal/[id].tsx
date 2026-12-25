import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Body, Button, Card, Chip, Food3D, H2, Kicker, Num, Small, Title, s } from '@/components/ui';
import { SLOT_LABEL, ingredientLabel, macrosOf, mealById, scaleQty, swapOptions } from '@/data/plan';
import { fits } from '@/lib/profile';
import { dateKey, portionFor, scaleMacros, useStore } from '@/lib/store';
import { rateMeal, refreshNextWeek } from '@/lib/taste';
import { C, F } from '@/theme';

export default function MealSheet() {
  const { id, index } = useLocalSearchParams<{ id: string; index?: string }>();
  const { state, update } = useStore();
  const meal = mealById(id);
  // Opened from today's plan: show it at today's portion size.
  const portion = index !== undefined && !meal.fixed ? portionFor(state) : 1;
  const m = scaleMacros(macrosOf(meal), portion);
  const rating = state.ratings[id];
  // Loved meals first, "not for me" meals never offered.
  const swaps =
    index !== undefined
      ? swapOptions(id)
          .filter((o) => state.ratings[o.id] !== 'nope' && fits(o, state.profile))
          .sort((a, b) => Number(state.ratings[b.id] === 'love') - Number(state.ratings[a.id] === 'love'))
          .slice(0, 3)
      : [];

  const swapTo = (newId: string) => {
    update((st) => ({ ...st, swaps: { ...st.swaps, [`${dateKey()}:${index}`]: newId } }));
    router.back();
  };

  const rate = (r: 'love' | 'nope') => update((st) => rateMeal(st, id, r));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 18, paddingBottom: 60 }}>
      <View style={{ backgroundColor: C.accent, borderRadius: 30, padding: 20, gap: 10 }}>
        <Kicker style={{ color: C.onAccent }}>
          {SLOT_LABEL[meal.slot]}
          {meal.minutes ? ` · ${meal.minutes} min` : ''}
        </Kicker>
        <View style={{ alignItems: 'center', paddingVertical: 6 }}>
          <Food3D id={id} size={130} />
        </View>
        <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 26, lineHeight: 29, textTransform: 'uppercase' }}>{meal.name}</Text>
      </View>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {(
          [
            ['kcal', String(m.kcal), C.ink],
            ['protein', `${m.p}g`, C.accent],
            ['carbs', `${m.c}g`, C.carbs],
            ['fat', `${m.f}g`, C.fat],
          ] as const
        ).map(([label, v, color]) => (
          <View key={label} style={{ alignItems: 'center', gap: 2 }}>
            <Num style={{ fontSize: 22, color }}>{v}</Num>
            <Small style={{ fontSize: 12 }}>{label}</Small>
          </View>
        ))}
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <Chip label={rating === 'love' ? '★ Loved it' : '☆ Loved it'} on={rating === 'love'} onPress={() => rate('love')} />
        </View>
        <View style={{ flex: 1 }}>
          <Chip label="Not for me" on={rating === 'nope'} onPress={() => rate('nope')} />
        </View>
      </View>

      {meal.items.length ? (
        <Card style={{ gap: 8 }}>
          <H2>Ingredients</H2>
          {portion !== 1 ? <Small style={{ fontSize: 12 }}>Sized for your target ({Math.round(portion * 100)}% of the recipe)</Small> : null}
          {meal.items.map(([k, q]) => (
            <Body key={k} style={{ fontSize: 14 }}>
              {ingredientLabel(k, scaleQty(k, q, portion))}
            </Body>
          ))}
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <H2>How to make it</H2>
        {meal.steps.map((step, i) => (
          <View key={i} style={[s.row, { alignItems: 'flex-start' }]}>
            <Num style={{ fontSize: 16, color: C.accent, width: 20 }}>{i + 1}</Num>
            <Body style={{ flex: 1, fontSize: 14 }}>{step}</Body>
          </View>
        ))}
      </Card>

      {swaps.length ? (
        <View style={{ gap: 10 }}>
          <H2>Not feeling it? Swap for</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {swaps.map((o) => (
              <Chip key={o.id} label={`${state.ratings[o.id] === 'love' ? '★ ' : ''}${o.name} · ${macrosOf(o).kcal}`} onPress={() => swapTo(o.id)} />
            ))}
          </View>
        </View>
      ) : null}

      {meal.source ? (
        <Button
          label={meal.source === 'ai' ? 'Remove this AI recipe' : 'Delete my recipe'}
          kind="ghost"
          glyph="trash"
          onPress={() => {
            router.back();
            update((st) => {
              const ratings = { ...st.ratings };
              delete ratings[id];
              return refreshNextWeek({ ...st, ratings, myMeals: st.myMeals.filter((x) => x.id !== id) });
            });
          }}
        />
      ) : null}
      <Button label="Done" onPress={() => router.back()} kind="ghost" />
    </ScrollView>
  );
}
