import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Body, Card, Check, H2, Header, Icon, MacroBar, Ring, Screen, Small, s, tap } from '@/components/ui';
import { SLOT_LABEL, SLOT_TIME, WEEK, dayIndex, macrosOf, mealById, type Macros } from '@/data/plan';
import { todayFromHealth } from '@/lib/health';
import { dateKey, eatenMacros, onTrackLast7, plannedMeals, useStore } from '@/lib/store';
import { C } from '@/theme';

export default function Today() {
  const { state, update } = useStore();
  const [health, setHealth] = useState<Macros | null>(null);
  const today = new Date();
  const key = dateKey(today);
  const day = WEEK[dayIndex(today)];
  const meals = plannedMeals(state);
  const eaten = state.eaten[key] ?? [];
  const t = state.targets;

  useFocusEffect(
    useCallback(() => {
      if (state.health) todayFromHealth().then(setHealth);
    }, [state.health]),
  );

  // CalAI (through Apple Health) wins when it has data; otherwise count ticked meals.
  const fromHealth = health && health.kcal > 0;
  const m = fromHealth ? health! : eatenMacros(state);
  const streak = onTrackLast7(state);

  const toggle = (id: string) =>
    update((st) => {
      const list = st.eaten[key] ?? [];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...st, eaten: { ...st.eaten, [key]: next } };
    });

  const dateLabel = today.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Screen>
        <Header kicker={`${dateLabel} · ${day.training}`} title={greeting()} icon="bell.fill" onIcon={() => router.push('/you')} />

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <Ring value={m.kcal} goal={t.kcal} />
          <View style={{ flex: 1, gap: 14 }}>
            <MacroBar label="Protein" value={m.p} goal={t.p} color={C.accent} />
            <MacroBar label="Carbs" value={m.c} goal={t.c} color={C.carbs} />
            <MacroBar label="Fat" value={m.f} goal={t.f} color={C.fat} />
          </View>
        </Card>

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
          <Icon name="flame.fill" size={26} color={C.accent} />
          <View style={{ flex: 1, gap: 2 }}>
            <Body style={{ fontWeight: '700', fontSize: 14 }}>On track {streak} of the last 7 days</Body>
            <Small style={{ fontSize: 12 }}>One big day never resets this. The next meal is the win.</Small>
          </View>
        </Card>

        <View style={s.row}>
          <H2 style={{ flex: 1 }}>Today’s meals</H2>
          <Small style={{ fontSize: 12 }}>{fromHealth ? 'Totals from CalAI' : 'Tick meals as you eat'}</Small>
        </View>

        <View style={{ gap: 10 }}>
          {meals.map((id, i) => {
            const meal = mealById(id);
            const mm = macrosOf(meal);
            const done = eaten.includes(id);
            return (
              <Pressable
                key={`${id}-${i}`}
                onPress={() => {
                  tap();
                  router.push({ pathname: '/meal/[id]', params: { id, index: String(i) } });
                }}
                style={[s.row, { backgroundColor: C.surface, borderRadius: 20, padding: 12, paddingRight: 14, opacity: done ? 0.6 : 1 }]}>
                <View style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={meal.icon} size={24} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Small style={{ fontSize: 12 }}>
                    {SLOT_LABEL[meal.slot]} · {SLOT_TIME[meal.slot]}
                  </Small>
                  <Body style={{ fontWeight: '700' }} numberOfLines={1}>
                    {meal.name}
                  </Body>
                  <Small style={{ fontSize: 12 }}>
                    {mm.kcal} kcal · {mm.p} g protein
                  </Small>
                </View>
                <Check on={done} onPress={() => toggle(id)} />
              </Pressable>
            );
          })}
        </View>
      </Screen>

      <Pressable
        onPress={() => {
          tap();
          router.push('/checkin');
        }}
        style={{ position: 'absolute', right: 20, bottom: 104, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.accent, borderRadius: 28, paddingVertical: 14, paddingHorizontal: 20, shadowColor: C.accent, shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }}>
        <Icon name="waveform.path.ecg" size={18} color={C.onAccent} />
        <Body style={{ color: C.onAccent, fontWeight: '800' }}>Craving?</Body>
      </Pressable>
    </View>
  );
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Morning, Pri' : h < 17 ? 'Afternoon, Pri' : 'Evening, Pri';
}
