import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Body, Button, Card, Check, Chip, Food3D, Glyph, H2, Header, Kicker, MacroBar, Ring, Screen, Small, TopBar, fmtTime, s, tap } from '@/components/ui';
import { Cupcake } from '@/components/cupcake';
import { FOOD } from '@/data/food';
import { SLOT_LABEL, SLOT_TIME, mealById, type Macros } from '@/data/plan';
import { todayFromHealth } from '@/lib/health';
import { SUPPLEMENTS, WATER_GOAL, dateKey, eatenMacros, isRestDay, mealMacros, plannedMeals, portionFor, useStore, workoutFor } from '@/lib/store';
import { C, F } from '@/theme';

export default function Today() {
  const { state, update } = useStore();
  const [health, setHealth] = useState<Macros | null>(null);
  const now = new Date();
  const key = dateKey(now);
  const training = workoutFor(state, now);
  const portion = portionFor(state, now);
  const cheat = state.cheatDays[key];
  const meals = plannedMeals(state);
  const own = state.own[key] ?? [];
  const replaced = new Set(own.map((o) => o.replaces));
  const eaten = state.eaten[key] ?? [];
  const t = state.targets;

  useFocusEffect(
    useCallback(() => {
      if (state.health) todayFromHealth().then(setHealth);
    }, [state.health]),
  );

  // CalAI (through Apple Health) wins when it has data; otherwise count ticked and logged meals.
  const fromHealth = !!health && health.kcal > 0;
  const m = fromHealth ? health! : eatenMacros(state);

  const toggleMeal = (id: string) =>
    update((st) => {
      const list = st.eaten[key] ?? [];
      return { ...st, eaten: { ...st.eaten, [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id] } };
    });

  const water = state.water[key] ?? 0;
  const supps = state.supps[key] ?? [];
  const rest = isRestDay(state, now);

  return (
    <Screen>
      <TopBar pill="Craving?" onPill={() => router.push('/checkin')} />
      <Header kicker={now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} title="Today" />

      {/* Calories and macros */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
        <Ring value={m.kcal} goal={t.kcal} size={132} />
        <View style={{ flex: 1, gap: 14 }}>
          <MacroBar label="Protein" value={m.p} goal={t.p} color={C.accent} />
          <MacroBar label="Carbs" value={m.c} goal={t.c} color={C.carbs} />
          <MacroBar label="Fat" value={m.f} goal={t.f} color={C.fat} />
        </View>
      </Card>
      {fromHealth ? <Small style={{ marginTop: -8, textAlign: 'center', fontSize: 12 }}>Totals from CalAI through Apple Health</Small> : null}

      {cheat ? (
        <Pressable onPress={() => (tap(), router.navigate('/achievements'))}>
          <View style={{ backgroundColor: C.white, borderRadius: 28, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Cupcake size={58} />
            <View style={{ flex: 1, gap: 3 }}>
              <Kicker style={{ color: C.accentDeep }}>Cheat day · you earned it</Kicker>
              <Body style={{ color: C.onAccent, fontFamily: F.bold }}>{[...cheat.treats, cheat.note].filter(Boolean).join(' · ') || 'Your day, your way.'}</Body>
              <Small style={{ color: '#5B4A63', fontSize: 12 }}>Enjoy it. Tomorrow is a normal day, no making up for it.</Small>
            </View>
          </View>
        </Pressable>
      ) : null}

      {/* Workout */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Food3D id="workout" size={52} />
        <View style={{ flex: 1, gap: 3 }}>
          <Kicker>{rest ? 'Rest day' : `Workout · ${fmtTime(state.workoutTime.hour, state.workoutTime.minute)}`}</Kicker>
          <H2>{training}</H2>
          <Small style={{ fontSize: 12 }}>{rest ? 'Prep the week and take a walk if you feel like it.' : state.profile ? `${state.profile.sessionMin} min${state.profile.gym === 'Home' ? ' at home' : state.profile.gym === 'Gym' ? ' at the gym' : ''}. Tick it when you’re done.` : 'Tick it when you’re done.'}</Small>
        </View>
        <Check
          on={!!state.workouts[key]}
          label="Workout done"
          onPress={() => update((st) => ({ ...st, workouts: { ...st.workouts, [key]: !st.workouts[key] } }))}
        />
      </Card>

      {/* Meals */}
      <View style={[s.row, { marginTop: 6 }]}>
        <Title2>Today’s meals</Title2>
      </View>
      {portion !== 1 ? (
        <Small style={{ marginTop: -6, fontSize: 12 }}>
          Portions {portion > 1 ? 'up' : 'down'} {Math.round(Math.abs(portion - 1) * 100)}% to match your {t.kcal.toLocaleString()} kcal target
        </Small>
      ) : null}
      <View style={{ gap: 10 }}>
        {meals.map((id, i) => {
          if (replaced.has(i)) return null;
          const meal = mealById(id);
          const mm = mealMacros(state, id, now);
          const done = eaten.includes(id);
          const rating = state.ratings[id];
          return (
            <Pressable
              key={`${id}-${i}`}
              onPress={() => {
                tap();
                router.push({ pathname: '/meal/[id]', params: { id, index: String(i) } });
              }}
              style={[s.row, { backgroundColor: C.surface, borderRadius: 24, padding: 12, paddingRight: 14, opacity: done ? 0.55 : 1 }]}>
              <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
                <Food3D id={id} size={46} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Kicker style={{ fontSize: 10 }}>
                  {SLOT_LABEL[meal.slot]} · {SLOT_TIME[meal.slot]}
                </Kicker>
                <View style={[s.row, { gap: 6 }]}>
                  <Body style={{ fontFamily: F.bold, flexShrink: 1 }} numberOfLines={1}>
                    {meal.name}
                  </Body>
                  {rating === 'love' ? <Glyph name="starFill" size={14} color={C.accent} /> : null}
                </View>
                <Small style={{ fontSize: 12 }}>
                  {mm.kcal} kcal · {mm.p} g protein
                </Small>
              </View>
              <Check on={done} onPress={() => toggleMeal(id)} label={`Ate ${meal.name}`} />
            </Pressable>
          );
        })}
        {own.map((o) => (
          <View key={o.id} style={[s.row, { backgroundColor: C.surface, borderRadius: 24, padding: 12, paddingRight: 14, borderWidth: 1.5, borderColor: C.accent }]}>
            <View style={{ width: 60, height: 60, borderRadius: 20, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
              <Food3D id="ownmeal" size={46} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Kicker style={{ fontSize: 10, color: C.accent }}>My own meal{o.replaces !== null ? ` · ${SLOT_LABEL[mealById(meals[o.replaces]).slot]}` : ''}</Kicker>
              <Body style={{ fontFamily: F.bold }} numberOfLines={1}>
                {o.name}
              </Body>
              <Small style={{ fontSize: 12 }}>
                {o.kcal} kcal · {o.p} g protein
              </Small>
            </View>
            <Pressable
              hitSlop={10}
              accessibilityLabel={`Remove ${o.name}`}
              onPress={() => update((st) => ({ ...st, own: { ...st.own, [key]: (st.own[key] ?? []).filter((x) => x.id !== o.id) } }))}>
              <Glyph name="trash" size={18} color={C.mute} />
            </Pressable>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Button label="My own meal" glyph="plus" kind="ghost" onPress={() => router.push('/own-meal')} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Change plans" kind="ghost" onPress={() => router.push('/change')} />
          </View>
        </View>
        {state.profile?.coach !== 'none' ? <Button label="Ask your coach" glyph="star" kind="dark" onPress={() => router.push('/coach')} /> : null}
      </View>

      {/* Water and supplements */}
      <Card style={{ gap: 14, marginTop: 6 }}>
        <View style={s.row}>
          <H2 style={{ flex: 1 }}>Water</H2>
          <Small>
            {water} of {WATER_GOAL} bottles
          </Small>
        </View>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          {Array.from({ length: water >= WATER_GOAL ? Math.min(water + 1, 6) : WATER_GOAL }, (_, i) => i).map((i) => (
            <Pressable
              key={i}
              accessibilityLabel={`${i + 1} bottles`}
              onPress={() => {
                tap();
                update((st) => ({ ...st, water: { ...st.water, [key]: water === i + 1 ? i : i + 1 } }));
              }}
              style={{ flex: 1, alignItems: 'center', opacity: i < water ? 1 : 0.22 }}>
              <Image source={FOOD.water} style={{ width: 40, height: 40 }} />
            </Pressable>
          ))}
        </View>
        <View style={{ height: 1, backgroundColor: C.line }} />
        <View style={s.row}>
          <Image source={FOOD.pill} style={{ width: 26, height: 26 }} />
          <H2 style={{ flex: 1 }}>Supplements</H2>
          <Small>
            {supps.length}/{SUPPLEMENTS.length}
          </Small>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {SUPPLEMENTS.map((x) => (
            <Chip
              key={x}
              small
              label={supps.includes(x) ? `✓ ${x}` : x}
              on={supps.includes(x)}
              onPress={() =>
                update((st) => {
                  const l = st.supps[key] ?? [];
                  return { ...st, supps: { ...st.supps, [key]: l.includes(x) ? l.filter((y) => y !== x) : [...l, x] } };
                })
              }
            />
          ))}
        </View>
      </Card>

    </Screen>
  );
}

const Title2 = ({ children }: { children: string }) => <H2 style={{ flex: 1, fontSize: 20 }}>{children}</H2>;
