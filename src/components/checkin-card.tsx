import { Image } from 'expo-image';
import { View } from 'react-native';

import { Body, Card, Chip, H2, Kicker, Small, s } from '@/components/ui';
import { FOOD } from '@/data/food';
import { CHECK_QS, checkReply } from '@/lib/coach';
import { dateKey, useStore, type DayCheck } from '@/lib/store';
import { C, F } from '@/theme';

/** Ten-second daily check-in: mood, energy, body. */
export function CheckInCard() {
  const { state, update } = useStore();
  const key = dateKey();
  const check = state.checks[key] ?? ({} as Partial<DayCheck>);
  return (
    <Card style={{ gap: 14 }}>
      <View style={s.row}>
        <Image source={FOOD.mood} style={{ width: 28, height: 28 }} />
        <H2 style={{ flex: 1 }}>Daily check-in</H2>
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
  );
}
