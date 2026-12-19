import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Display, Glyph, Kicker, TopBar, tap } from '@/components/ui';
import { quoteOfDay } from '@/lib/coach';
import { useStore } from '@/lib/store';
import { C, F } from '@/theme';

/** Front page: the FUEL wordmark and a quote. Tap the quote to jump into today. */
export default function Home() {
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const name = (state.profile?.name || '').toUpperCase();
  const nameSize = name.length <= 4 ? 104 : name.length <= 6 ? 84 : name.length <= 8 ? 64 : 48;
  const now = new Date();
  const pill = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 14, paddingHorizontal: 22, paddingBottom: 120 }}>
      <TopBar pill={pill} />

      <View style={{ alignItems: 'center', marginTop: 44, gap: 4 }}>
        <Kicker style={{ color: C.accent, fontSize: 12 }}>{greeting(now)}</Kicker>
        {name ? <Display size={nameSize}>{name}</Display> : <Display size={84}>HI.</Display>}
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
          gap: 20,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}>
        <Text style={{ color: C.accentDeep, fontFamily: F.display, fontSize: 44, lineHeight: 46, letterSpacing: -0.6, textTransform: 'uppercase' }}>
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

const greeting = (d: Date) => (d.getHours() < 12 ? 'Good morning' : d.getHours() < 17 ? 'Good afternoon' : 'Good evening');
