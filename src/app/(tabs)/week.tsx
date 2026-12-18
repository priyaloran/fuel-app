import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Body, Card, Food3D, Glyph, H2, Header, Kicker, Screen, Small, TopBar, s, tap } from '@/components/ui';
import { MEALS, WEEK, dayIndex } from '@/data/plan';
import { dateKey, hasLog, plannedTotal, thisWeek, useStore } from '@/lib/store';
import { C, F } from '@/theme';

export default function Week() {
  const { state } = useStore();
  const days = thisWeek();
  const todayKey = dateKey();
  const open = (d: Date) => {
    tap();
    router.push({ pathname: '/day/[date]', params: { date: dateKey(d) } });
  };
  const loved = MEALS.filter((m) => state.ratings[m.id] === 'love');
  const nope = MEALS.filter((m) => state.ratings[m.id] === 'nope');
  const range = `${days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  return (
    <Screen>
      <TopBar pill={range} />
      <Header kicker="Tap a day for photo + notes" title="This week" />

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
                    <Small style={{ fontSize: 12 }}>{plan.training}</Small>
                  </View>
                  <Kicker style={{ color: C.ink }}>{total.kcal.toLocaleString()} kcal</Kicker>
                  <Glyph name="chevron" size={14} color={C.mute} />
                </View>
                <View style={[s.row, { gap: 6 }]}>
                  {plan.meals.map((id, i) => (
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

      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <Glyph name="starFill" size={20} color={C.accent} />
          <H2 style={{ flex: 1 }}>Meals you loved</H2>
        </View>
        {loved.length ? (
          <RatingRow ids={loved.map((m) => m.id)} names={loved.map((m) => m.name)} />
        ) : (
          <Small>Open any meal and tap “Loved it”. Loved meals get picked more often.</Small>
        )}
        <View style={{ height: 1, backgroundColor: C.line }} />
        <View style={s.row}>
          <Glyph name="nope" size={20} color={C.mute} />
          <H2 style={{ flex: 1 }}>Not for you</H2>
        </View>
        {nope.length ? <RatingRow ids={nope.map((m) => m.id)} names={nope.map((m) => m.name)} /> : <Small>Nothing yet.</Small>}
      </Card>
    </Screen>
  );
}

function RatingRow({ ids, names }: { ids: string[]; names: string[] }) {
  return (
    <View style={{ gap: 8 }}>
      {ids.map((id, i) => (
        <Pressable key={id} onPress={() => router.push({ pathname: '/meal/[id]', params: { id } })} style={[s.row, { gap: 10 }]}>
          <Food3D id={id} size={30} bob={false} />
          <Body style={{ flex: 1, fontSize: 14 }}>{names[i]}</Body>
        </Pressable>
      ))}
    </View>
  );
}
