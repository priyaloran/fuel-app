import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Body, Button, Card, Food3D, Glyph, H2, Kicker, Small, Title, s, tap } from '@/components/ui';
import { SLOT_LABEL, WEEK, dayIndex, mealById } from '@/data/plan';
import { pickProgressPhoto } from '@/lib/photos';
import { eatenMacros, fromKey, hasLog, mealMacros, plannedMeals, useStore, workoutFor } from '@/lib/store';
import { C, F } from '@/theme';

/** One day: progress picture, notes, and that day's meals with a quick rating. */
export default function DaySheet() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { state, update } = useStore();
  const d = fromKey(date);
  const plan = WEEK[dayIndex(d)];
  const entry = state.journal[date] ?? {};
  const meals = plannedMeals(state, d);
  const ate = eatenMacros(state, d);

  const setEntry = (patch: { photo?: string; notes?: string }) =>
    update((st) => ({ ...st, journal: { ...st.journal, [date]: { ...(st.journal[date] ?? {}), ...patch } } }));

  const rate = (id: string, r: 'love' | 'nope') =>
    update((st) => {
      const ratings = { ...st.ratings };
      if (ratings[id] === r) delete ratings[id];
      else ratings[id] = r;
      return { ...st, ratings };
    });

  const addPhoto = async () => {
    tap();
    const uri = await pickProgressPhoto(date).catch(() => null);
    if (uri) setEntry({ photo: uri });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 6 }}>
        <Kicker>{d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} · {workoutFor(state, d)}</Kicker>
        <Title style={{ fontSize: 38, lineHeight: 40 }}>{plan.name}</Title>
      </View>

      <Pressable onPress={addPhoto} accessibilityLabel="Add progress picture">
        {entry.photo ? (
          <View>
            <Image source={{ uri: entry.photo }} style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: 28 }} contentFit="cover" />
            <View style={{ position: 'absolute', right: 14, bottom: 14, backgroundColor: C.accent, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 }}>
              <Kicker style={{ color: C.onAccent }}>Change photo</Kicker>
            </View>
          </View>
        ) : (
          <View style={{ height: 220, borderRadius: 28, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', gap: 10 }}>
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.onAccent, alignItems: 'center', justifyContent: 'center' }}>
              <Glyph name="camera" size={26} color={C.accent} />
            </View>
            <Kicker style={{ color: C.onAccent, fontSize: 13 }}>Add progress picture</Kicker>
            <Small style={{ color: C.onAccent }}>Same spot, same light, once a week works best</Small>
          </View>
        )}
      </Pressable>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Notes</Kicker>
        <TextInput
          value={entry.notes ?? ''}
          onChangeText={(notes) => setEntry({ notes })}
          placeholder="Energy, sleep, how the lift felt, wins, anything"
          placeholderTextColor={C.mute}
          multiline
          style={[s.input, { minHeight: 120, textAlignVertical: 'top', fontFamily: F.body }]}
        />
      </View>

      {hasLog(state, d) ? (
        <Small>
          Logged: {ate.kcal.toLocaleString()} kcal · {ate.p} g protein
        </Small>
      ) : null}

      <Card style={{ gap: 12 }}>
        <H2>Rate the meals</H2>
        <Small style={{ marginTop: -6 }}>Loved meals show up more. “Not for me” ones get swapped out over time.</Small>
        {meals.map((id, i) => {
          const meal = mealById(id);
          const r = state.ratings[id];
          return (
            <View key={i} style={[s.row, { gap: 10 }]}>
              <Food3D id={id} size={36} bob={false} />
              <View style={{ flex: 1 }}>
                <Kicker style={{ fontSize: 10 }}>{SLOT_LABEL[meal.slot]}</Kicker>
                <Body style={{ fontSize: 14 }} numberOfLines={1}>
                  {meal.name}
                </Body>
                <Small style={{ fontSize: 11 }}>{mealMacros(state, meal.id, d).kcal} kcal</Small>
              </View>
              <Pressable onPress={() => (tap(), rate(id, 'love'))} hitSlop={8} accessibilityLabel={`Loved ${meal.name}`}>
                <Glyph name={r === 'love' ? 'starFill' : 'star'} size={24} color={r === 'love' ? C.accent : C.mute} />
              </Pressable>
              <Pressable onPress={() => (tap(), rate(id, 'nope'))} hitSlop={8} accessibilityLabel={`Not for me: ${meal.name}`}>
                <Glyph name="nope" size={24} color={r === 'nope' ? C.ink : C.mute} stroke={r === 'nope' ? 2.4 : 2} />
              </Pressable>
            </View>
          );
        })}
      </Card>

      <Button label="Done" onPress={() => router.back()} />
    </ScrollView>
  );
}
