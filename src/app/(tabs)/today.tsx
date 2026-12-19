import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Body, Button, Card, Check, Chip, Food3D, Glyph, H2, Header, Kicker, MacroBar, Ring, Screen, Small, TopBar, fmtTime, s, tap } from '@/components/ui';
import { FOOD } from '@/data/food';
import { SLOT_LABEL, SLOT_TIME, macrosOf, mealById, type Macros } from '@/data/plan';
import { CHECK_QS, checkReply, whyToday } from '@/lib/coach';
import { todayFromHealth } from '@/lib/health';
import { SUPPLEMENTS, WATER_GOAL, dateKey, eatenMacros, isRestDay, plannedMeals, useStore, workoutFor, type DayCheck } from '@/lib/store';
import { C, F } from '@/theme';

export default function Today() {
  const { state, update } = useStore();
  const [health, setHealth] = useState<Macros | null>(null);
  const now = new Date();
  const key = dateKey(now);
  const training = workoutFor(state, now);
  const coachOn = state.profile?.coach !== 'none';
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
  const check = state.checks[key] ?? ({} as Partial<DayCheck>);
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

      {/* Why today looks like this */}
      {coachOn ? (
        <Card lilac style={{ gap: 10 }}>
        <View style={s.row}>
          <Image source={FOOD.sparkles} style={{ width: 28, height: 28 }} />
          <Kicker style={{ color: C.onAccent, flex: 1 }}>Why today’s plan</Kicker>
        </View>
        <Body style={{ color: C.onAccent, fontFamily: F.semi }}>{whyToday(state, now)}</Body>
      </Card>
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
        <Small style={{ fontSize: 12 }}>Tap a picture</Small>
      </View>
      <View style={{ gap: 10 }}>
        {meals.map((id, i) => {
          if (replaced.has(i)) return null;
          const meal = mealById(id);
          const mm = macrosOf(meal);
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

      {/* Daily check-in */}
      <Card style={{ gap: 14 }}>
        <View style={s.row}>
          <Image source={FOOD.mood} style={{ width: 28, height: 28 }} />
          <H2 style={{ flex: 1 }}>Check-in</H2>
          <Small>10 seconds</Small>
        </View>
        {CHECK_QS.map((q) => (
          <View key={q.key} style={{ gap: 8 }}>
            <Kicker style={{ color: C.ink }}>{q.q}</Kicker>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {q.options.map((o) => (
                <Chip
                  key={o}
                  small
                  label={o}
                  on={check[q.key] === o}
                  onPress={() => update((st) => ({ ...st, checks: { ...st.checks, [key]: { ...(st.checks[key] ?? {}), [q.key]: o } as DayCheck } }))}
                />
              ))}
            </View>
          </View>
        ))}
        {check.mood || check.energy || check.body ? (
          <View style={{ backgroundColor: C.raised, borderRadius: 18, padding: 14 }}>
            <Body style={{ fontFamily: F.semi }}>{checkReply(check)}</Body>
          </View>
        ) : null}
      </Card>
    </Screen>
  );
}

const Title2 = ({ children }: { children: string }) => <H2 style={{ flex: 1, fontSize: 20 }}>{children}</H2>;
