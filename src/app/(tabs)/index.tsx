import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar, tap } from '@/components/ui';
import { quoteOfDay } from '@/lib/coach';
import { C, F } from '@/theme';

/** Front page: just the quote of the day. Tap it to jump into today. */
export default function Home() {
  const insets = useSafeAreaInsets();
  const now = new Date();
  const pill = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 14, paddingHorizontal: 22, paddingBottom: 120 }}>
      <TopBar pill={pill} />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open today"
        onPress={() => {
          tap();
          router.navigate('/today');
        }}
        style={({ pressed }) => ({
          marginTop: 40,
          flex: 1,
          maxHeight: 520,
          backgroundColor: C.white,
          borderRadius: 30,
          padding: 26,
          justifyContent: 'center',
          transform: [{ scale: pressed ? 0.98 : 1 }],
        })}>
        <Text style={{ color: C.accentDeep, fontFamily: F.display, fontSize: 50, lineHeight: 52, letterSpacing: -0.6, textTransform: 'uppercase' }}>
          {quoteOfDay(now)}
        </Text>
      </Pressable>
    </View>
  );
}
