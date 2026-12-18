import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Body, Card, H2, Header, Icon, Screen, Small, s, tap } from '@/components/ui';
import { WEEK, dayIndex, dayTotals, mealById } from '@/data/plan';
import { useStore } from '@/lib/store';
import { C } from '@/theme';

export default function Week() {
  const { state } = useStore();
  const today = dayIndex();
  const totals = WEEK.map(dayTotals);
  const avg = Math.round(totals.reduce((a, t) => a + t.kcal, 0) / 7);
  const max = Math.max(...totals.map((t) => t.kcal), state.targets.kcal) * 1.08;

  return (
    <Screen>
      <Header kicker={`Average ${avg.toLocaleString()} kcal a day`} title="This week" />

      <Card style={{ gap: 12 }}>
        <Small style={{ fontSize: 12 }}>Planned calories vs your {state.targets.kcal.toLocaleString()} target</Small>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 130 }}>
          {WEEK.map((d, i) => {
            const isToday = i === today;
            const color = isToday ? C.accent : i < today ? C.ink : d.meals.includes('flex') ? C.fat : C.raised;
            return (
              <View key={d.name} style={{ alignItems: 'center', gap: 6, width: 34 }}>
                <View style={{ width: '100%', height: (totals[i].kcal / max) * 100, borderRadius: 8, backgroundColor: color }} />
                <Small style={{ fontSize: 12, fontWeight: '700', color: isToday ? C.accent : C.mute }}>{d.short}</Small>
              </View>
            );
          })}
        </View>
      </Card>

      {WEEK.map((d, i) => {
        const t = totals[i];
        const isToday = i === today;
        return (
          <Card key={d.name} style={[{ gap: 10 }, isToday ? { borderWidth: 1.5, borderColor: C.accent } : {}]}>
            <View style={s.row}>
              <H2 style={{ flex: 1, fontSize: 16 }}>{isToday ? `${d.name} · today` : d.name}</H2>
              <Small style={{ color: C.ink, fontWeight: '700' }}>{t.kcal.toLocaleString()} kcal</Small>
              <Small style={{ color: C.accent, fontWeight: '700' }}>{t.p} g P</Small>
            </View>
            <View style={s.row}>
              <Icon name={d.meals.includes('flex') ? 'bed.double.fill' : 'dumbbell.fill'} size={16} color={C.mute} />
              <Small>{d.training}</Small>
            </View>
            <View style={{ gap: 6 }}>
              {d.meals
                .filter((id) => id !== 'choc')
                .map((id) => (
                  <Pressable
                    key={id}
                    onPress={() => {
                      tap();
                      router.push({ pathname: '/meal/[id]', params: { id } });
                    }}>
                    <Body style={{ fontSize: 14 }}>{mealById(id).name}</Body>
                  </Pressable>
                ))}
              {d.meals.includes('choc') ? <Small style={{ fontSize: 12 }}>+ 2 squares dark chocolate</Small> : null}
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
