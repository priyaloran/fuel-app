import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Body, Button, Card, Food3D, Glyph, H2, Kicker, Small, Title, s, tap } from '@/components/ui';
import { MEALS, SLOT_LABEL, macrosOf, type Meal } from '@/data/plan';
import { fits } from '@/lib/profile';
import { useStore } from '@/lib/store';
import { buildWeek, nextMonday, recommendations, weekKey } from '@/lib/taste';
import { C, F } from '@/theme';

/** Your meal catalog: what you loved, what you didn't, and what to try next. */
export default function MealsCatalog() {
  const { state, update } = useStore();
  const [built, setBuilt] = useState(false);
  const loved = MEALS.filter((m) => state.ratings[m.id] === 'love');
  const nope = MEALS.filter((m) => state.ratings[m.id] === 'nope');
  const recs = recommendations(state, 4);
  // Only recipes that fit your diet and dislikes; the rest are tucked away.
  const unrated = MEALS.filter((m) => !state.ratings[m.id] && !m.fixed && fits(m, state.profile));
  const hidden = MEALS.filter((m) => !m.fixed && !fits(m, state.profile)).length;
  const mine = MEALS.filter((m) => m.source);
  const open = (id: string) => (tap(), router.push({ pathname: '/meal/[id]', params: { id } }));

  const build = () => {
    const mon = nextMonday();
    update((st) => ({ ...st, plans: { ...st.plans, [weekKey(mon)]: buildWeek(st, mon) } }));
    setBuilt(true);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 22, paddingBottom: 60 }}>
      <View style={{ gap: 6 }}>
        <Kicker>{loved.length} loved · {nope.length} not for you · {MEALS.length - 1} recipes</Kicker>
        <Title style={{ fontSize: 40, lineHeight: 42 }}>My meals</Title>
      </View>

      <View style={[s.row, { gap: 8 }]}>
        <View style={{ flex: 1 }}>
          <Button label="Add a recipe" glyph="plus" onPress={() => router.push('/recipe-new')} />
        </View>
      </View>

      {mine.length ? (
        <View style={{ gap: 12 }}>
          <H2 style={{ fontSize: 20 }}>Your recipes</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>
            {mine.map((m) => (
              <Bubble key={m.id} meal={m} ring={C.accent} onPress={() => open(m.id)} />
            ))}
          </View>
        </View>
      ) : null}

      <Section title="Loved" glyph="starFill" empty="Tap the star on any meal you enjoyed. They’ll show up here and in your future weeks.">
        {loved.map((m) => (
          <Bubble key={m.id} meal={m} ring={C.accent} onPress={() => open(m.id)} />
        ))}
      </Section>

      <Section title="Not for you" glyph="nope" empty="Meals you mark “Not for me” land here and stop being planned.">
        {nope.map((m) => (
          <Bubble key={m.id} meal={m} dim onPress={() => open(m.id)} />
        ))}
      </Section>

      <View style={{ gap: 12 }}>
        <View style={s.row}>
          <Food3D id="sparkles" size={26} bob={false} />
          <H2 style={{ flex: 1, fontSize: 20 }}>Recommended for you</H2>
        </View>
        {recs.map(({ meal, reason }) => {
          const m = macrosOf(meal);
          return (
            <Pressable key={meal.id} onPress={() => open(meal.id)} style={[s.row, { backgroundColor: C.surface, borderRadius: 24, padding: 12 }]}>
              <View style={{ width: 64, height: 64, borderRadius: 22, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
                <Food3D id={meal.id} size={48} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Kicker style={{ fontSize: 10, color: C.accent }}>{reason}</Kicker>
                <Body style={{ fontFamily: F.bold }}>{meal.name}</Body>
                <Small style={{ fontSize: 12 }}>
                  {SLOT_LABEL[meal.slot]} · {m.kcal} kcal · {m.p} g protein · {meal.minutes} min
                </Small>
              </View>
              <Glyph name="chevron" size={14} color={C.mute} />
            </Pressable>
          );
        })}
      </View>

      <Card lilac style={{ gap: 10 }}>
        <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 22, lineHeight: 26, textTransform: 'uppercase' }}>
          {built ? 'Next week is ready' : 'Build next week around your favorites'}
        </Text>
        <Body style={{ color: C.onAccent, fontFamily: F.semi }}>
          {built
            ? 'Loved meals come up more, “not for me” meals are gone, and every day still hits your targets. The grocery list updated too.'
            : 'Uses what you loved, skips what you didn’t, keeps every day on your calories and protein.'}
        </Body>
        <Button kind="dark" label={built ? 'See next week' : 'Build next week'} onPress={built ? () => router.push('/week') : build} />
      </Card>

      <View style={{ gap: 12 }}>
        <H2 style={{ fontSize: 20 }}>Haven’t rated yet</H2>
        {hidden ? <Small style={{ fontSize: 12, marginTop: -6 }}>{hidden} recipes don’t fit your diet or dislikes, so they’re hidden and never planned.</Small> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>
          {unrated.map((m) => (
            <Bubble key={m.id} meal={m} onPress={() => open(m.id)} />
          ))}
        </View>
      </View>

      <Button label="Done" kind="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}

function Section({ title, glyph, empty, children }: { title: string; glyph: 'starFill' | 'nope'; empty: string; children: React.ReactNode[] }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={s.row}>
        <Glyph name={glyph} size={20} color={glyph === 'starFill' ? C.accent : C.mute} />
        <H2 style={{ flex: 1, fontSize: 20 }}>{title}</H2>
        <Small>{children.length}</Small>
      </View>
      {children.length ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 }}>{children}</View>
      ) : (
        <View style={{ backgroundColor: C.surface, borderRadius: 22, padding: 16 }}>
          <Small>{empty}</Small>
        </View>
      )}
    </View>
  );
}

function Bubble({ meal, onPress, ring, dim }: { meal: Meal; onPress: () => void; ring?: string; dim?: boolean }) {
  return (
    <Pressable onPress={onPress} style={{ width: '33.33%', alignItems: 'center', gap: 6, opacity: dim ? 0.6 : 1 }} accessibilityLabel={meal.name}>
      <View
        style={{
          width: 88,
          height: 88,
          borderRadius: 44,
          backgroundColor: ring ? C.accent : C.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Food3D id={meal.id} size={56} bob={!dim} />
      </View>
      <Text numberOfLines={2} style={{ color: C.ink, fontFamily: F.semi, fontSize: 12, lineHeight: 15, textAlign: 'center', paddingHorizontal: 4 }}>
        {meal.name}
      </Text>
    </Pressable>
  );
}
