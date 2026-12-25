import { Redirect } from 'expo-router';
import { Tabs, type BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, Text, View } from 'react-native';

import { Cupcake } from '@/components/cupcake';
import { Glyph, tap, type GlyphName } from '@/components/ui';
import { useStore } from '@/lib/store';
import { C, F } from '@/theme';

const TABS: { name: string; title: string; glyph: GlyphName | 'cupcake' }[] = [
  { name: 'index', title: 'Home', glyph: 'home' },
  { name: 'today', title: 'Today', glyph: 'today' },
  { name: 'week', title: 'Week', glyph: 'week' },
  { name: 'grocery', title: 'Grocery', glyph: 'cart' },
  { name: 'achievements', title: 'Wins', glyph: 'cupcake' },
  { name: 'you', title: 'You', glyph: 'user' },
];

/** Floating dark pill bar; the active tab sits in a lilac pill. */
function PillBar({ state, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12), alignItems: 'center' }}>
      <View
        style={{
          flexDirection: 'row',
          width: '92%',
          maxWidth: 440,
          backgroundColor: '#232323',
          borderRadius: 34,
          padding: 6,
          gap: 2,
          shadowColor: '#000',
          shadowOpacity: 0.4,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
        }}>
        {state.routes.map((route, i) => {
          const tab = TABS.find((t) => t.name === route.name);
          if (!tab) return null;
          const on = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={tab.title}
              onPress={() => {
                tap();
                navigateToTab(route.key);
              }}
              style={{ flex: 1, alignItems: 'center', gap: 3, paddingVertical: 9, borderRadius: 28, backgroundColor: on ? C.accent : 'transparent' }}>
              {tab.glyph === 'cupcake' ? (
                <View style={{ height: 19, justifyContent: 'center' }}>
                  <Cupcake size={16} lit={false} />
                </View>
              ) : (
                <Glyph name={tab.glyph} size={19} color={on ? C.onAccent : C.ink} />
              )}
              <Text style={{ color: on ? C.onAccent : C.ink, fontFamily: F.bold, fontSize: 11 }}>{tab.title}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabLayout() {
  const { state } = useStore();
  // First open: the sign-up questionnaire comes before anything else.
  if (!state.profile) return <Redirect href="/onboarding" />;
  return (
    <Tabs tabBar={(props) => <PillBar {...props} />} screenOptions={{ headerShown: false }}>
      {TABS.map((t) => (
        <Tabs.Screen key={t.name} name={t.name} options={{ title: t.title }} />
      ))}
    </Tabs>
  );
}
