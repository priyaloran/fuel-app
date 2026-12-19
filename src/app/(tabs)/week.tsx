import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Body, Button, Card, Food3D, Glyph, H2, Kicker, Screen, Segmented, Small, Title, TopBar, s, tap } from '@/components/ui';
import { MEALS, WEEK, dayIndex } from '@/data/plan';
import { dateKey, hasLog, plannedMeals, plannedTotal, thisWeek, useStore, workoutFor } from '@/lib/store';
import { buildWeek, nextMonday, weekKey } from '@/lib/taste';
import { C, F } from '@/theme';

export default function Week() {
  const { state, update } = useStore();
  const [which, setWhich] = useState<'this' | 'next'>('this');
  const days = which === 'this' ? thisWeek() : thisWeek(nextMonday());
  const custom = !!state.plans[weekKey(days[0])];
  const build = () => update((st) => ({ ...st, plans: { ...st.plans, [weekKey(days[0])]: buildWeek(st, days[0]) } }));
  const reset = () =>
    update((st) => {
      const plans = { ...st.plans };
      delete plans[weekKey(days[0])];
      return { ...st, plans };
    });
  const todayKey = dateKey();
  const open = (d: Date) => {
    tap();
    router.push({ pathname: '/day/[date]', params: { date: dateKey(d) } });
  };
  const loved = MEALS.filter((m) => state.ratings[m.id] === 'love');
  const nope = MEALS.filter((m) => state.ratings[m.id] === 'nope');
  const recent = [...loved, ...nope].slice(0, 6);
  const range = `${days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  return (
    <Screen>
      <TopBar pill={range} />
      <Title style={{ fontSize: 40, lineHeight: 42, marginTop: 6 }}>{which === 'this' ? 'This week' : 'Next week'}</Title>
      <Segmented
        value={which}
        onChange={setWhich}
        options={[
          { value: 'this', label: 'This week' },
          { value: 'next', label: 'Next week' },
        ]}
      />

      <View style={[s.row, { justifyContent: 'space-between', gap: 4 }]}>
        {days.map((d) => {
          const k = dateKey(d);
          const photo = state.journal[k]?.photo;
          const isToday = k === todayKey;
          const logged = hasLog(state, d) || !!state.journal[k]?.notes || !!photo;
          return (
            <Pressable key={k} onPress={() => open(d)} accessibilityLabel={`Open ${WEEK[dayIndex(d)].name}`} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
              <Kicker style={{ fontSize: 10, color: isToday ? C.accent : C.mute }}>{WEEK[dayIndex(d)].name.slice(0, 3)}</Kicker>
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  overflow: 'hidden',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isToday ? C.accent : logged ? C.raised : C.surface,
                  borderWidth: photo ? 2 : 0,
                  borderColor: C.accent,
                }}>
                {photo ? (
                  <Image source={{ uri: photo }} style={{ width: 44, height: 44 }} contentFit="cover" />
                ) : (
                  <Text style={{ fontFamily: F.display, fontSize: 15, color: isToday ? C.onAccent : C.ink }}>{d.getDate()}</Text>
                )}
              </View>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: logged ? C.accent : 'transparent' }} />
            </Pressable>
          );
        })}
      </View>

      <View style={{ gap: 10 }}>
        {days.map((d) => {
          const k = dateKey(d);
          const plan = WEEK[dayIndex(d)];
          const total = plannedTotal(state, d);
          const isToday = k === todayKey;
          return (
            <Pressable key={k} onPress={() => open(d)}>
              <Card style={{ gap: 10, padding: 16, borderWidth: isToday ? 1.5 : 0, borderColor: C.accent }}>
                <View style={s.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <H2>{plan.name}</H2>
                    <Small style={{ fontSize: 12 }}>{workoutFor(state, d)}</Small>
                  </View>
                  <Kicker style={{ color: C.ink }}>{total.kcal.toLocaleString()} kcal</Kicker>
                  <Glyph name="chevron" size={14} color={C.mute} />
                </View>
                <View style={[s.row, { gap: 6 }]}>
                  {plannedMeals(state, d).map((id, i) => (
                    <View key={i} style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
                      <Food3D id={id} size={28} bob={false} />
                    </View>
                  ))}
                  {state.journal[k]?.notes ? <Small style={{ flex: 1, fontSize: 12, textAlign: 'right' }} >Note saved</Small> : null}
                </View>
              </Card>
            </Pressable>
          );
        })}
      </View>

      <Card lilac style={{ gap: 10 }}>
        <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 21, lineHeight: 25, textTransform: 'uppercase' }}>
          {custom ? 'Built from your favorites' : 'Make this week more you'}
        </Text>
        <Body style={{ color: C.onAccent, fontFamily: F.semi, fontSize: 14 }}>
          {custom
            ? 'Loved meals come up more and “not for me” meals are out. Every day still hits your targets.'
            : `Rebuild ${which === 'this' ? 'this' : 'next'} week around the meals you loved (${loved.length}) and without the ones you didn’t (${nope.length}).`}
        </Body>
        <View style={[s.row, { gap: 8 }]}>
          <Button kind="dark" label={custom ? 'Rebuild' : 'Build it'} onPress={build} />
          {custom ? <Button kind="dark" label="Standard plan" onPress={reset} /> : null}
        </View>
      </Card>

      <Pressable onPress={() => (tap(), router.push('/meals'))}>
        <Card style={{ gap: 12 }}>
          <View style={s.row}>
            <Glyph name="starFill" size={20} color={C.accent} />
            <H2 style={{ flex: 1, fontSize: 20 }}>My meals</H2>
            <Glyph name="chevron" size={14} color={C.mute} />
          </View>
          {recent.length ? (
            <View style={[s.row, { gap: 8 }]}>
              {recent.map((m) => (
                <View key={m.id} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: state.ratings[m.id] === 'love' ? C.accent : C.raised, alignItems: 'center', justifyContent: 'center', opacity: state.ratings[m.id] === 'love' ? 1 : 0.55 }}>
                  <Food3D id={m.id} size={30} bob={false} />
                </View>
              ))}
            </View>
          ) : null}
          <Small>Loved, not for you, and recipes picked for you.</Small>
        </Card>
      </Pressable>
    </Screen>
  );
}
