import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Display, Glyph, Kicker, TopBar, tap } from '@/components/ui';
import { WEEK, dayIndex } from '@/data/plan';
import { quoteOfDay } from '@/lib/coach';
import { C, F } from '@/theme';

/** Front page: the FUEL wordmark and a quote. Tap the quote to jump into today. */
export default function Home() {
  const insets = useSafeAreaInsets();
  const now = new Date();
  const day = WEEK[dayIndex(now)];
  const pill = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 14, paddingHorizontal: 22, paddingBottom: 120 }}>
      <TopBar pill={pill} />

      <View style={{ alignItems: 'center', marginTop: 44, gap: 4 }}>
        <Kicker style={{ color: C.accent, fontSize: 12 }}>Your plan</Kicker>
        <Display size={92}>FUEL</Display>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open today"
        onPress={() => {
          tap();
          router.navigate('/today');
        }}
        style={({ pressed }) => ({
          marginTop: 36,
          flex: 1,
          maxHeight: 430,
          backgroundColor: C.white,
          borderRadius: 30,
          padding: 24,
          justifyContent: 'space-between',
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}>
        <Kicker style={{ color: C.onAccent }}>{`${day.name} · ${day.training}`}</Kicker>
        <Text style={{ color: C.accentDeep, fontFamily: F.display, fontSize: 34, lineHeight: 38, letterSpacing: -0.6, textTransform: 'uppercase' }}>
          {quoteOfDay(now)}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', backgroundColor: C.onAccent, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 18 }}>
          <Text style={{ color: C.white, fontFamily: F.heavy, fontSize: 13, letterSpacing: 1 }}>START TODAY</Text>
          <Glyph name="chevron" size={14} color={C.white} stroke={2.6} />
        </View>
      </Pressable>
    </View>
  );
}
