import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { Body, Button, Card, Chip, H2, Icon, Num, Small, Title, s } from '@/components/ui';
import { SLOT_LABEL, ingredientLabel, macrosOf, mealById, swapOptions } from '@/data/plan';
import { dateKey, useStore } from '@/lib/store';
import { C } from '@/theme';

export default function MealSheet() {
  const { id, index } = useLocalSearchParams<{ id: string; index?: string }>();
  const { update } = useStore();
  const meal = mealById(id);
  const m = macrosOf(meal);
  const swaps = index !== undefined ? swapOptions(id).slice(0, 3) : [];

  const swapTo = (newId: string) => {
    const key = `${dateKey()}:${index}`;
    update((st) => ({ ...st, swaps: { ...st.swaps, [key]: newId } }));
    router.back();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 18, paddingBottom: 60 }}>
      <View style={s.row}>
        <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={meal.icon} size={28} color={C.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Small>
            {SLOT_LABEL[meal.slot]}
            {meal.minutes ? ` · ${meal.minutes} min` : ''}
          </Small>
          <Title style={{ fontSize: 24 }}>{meal.name}</Title>
        </View>
      </View>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {[
          ['kcal', m.kcal, C.ink],
          ['protein', `${m.p}g`, C.accent],
          ['carbs', `${m.c}g`, C.carbs],
          ['fat', `${m.f}g`, C.fat],
        ].map(([label, v, color]) => (
          <View key={String(label)} style={{ alignItems: 'center', gap: 2 }}>
            <Num style={{ fontSize: 26, color: String(color) }}>{String(v)}</Num>
            <Small style={{ fontSize: 12 }}>{String(label)}</Small>
          </View>
        ))}
      </Card>

      {meal.items.length ? (
        <Card style={{ gap: 8 }}>
          <H2 style={{ fontSize: 16 }}>Ingredients</H2>
          {meal.items.map(([k, q]) => (
            <Body key={k} style={{ fontSize: 14 }}>
              {ingredientLabel(k, q)}
            </Body>
          ))}
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <H2 style={{ fontSize: 16 }}>How to make it</H2>
        {meal.steps.map((step, i) => (
          <View key={i} style={[s.row, { alignItems: 'flex-start' }]}>
            <Num style={{ fontSize: 18, color: C.accent, width: 18 }}>{i + 1}</Num>
            <Body style={{ flex: 1, fontSize: 14 }}>{step}</Body>
          </View>
        ))}
      </Card>

      {swaps.length ? (
        <View style={{ gap: 10 }}>
          <H2 style={{ fontSize: 16 }}>Not feeling it? Swap for</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {swaps.map((o) => (
              <Chip key={o.id} label={`${o.name} · ${macrosOf(o).kcal}`} onPress={() => swapTo(o.id)} />
            ))}
          </View>
        </View>
      ) : null}

      <Button label="Done" onPress={() => router.back()} kind="ghost" />
    </ScrollView>
  );
}
