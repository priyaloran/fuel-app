import { Tabs } from 'expo-router/tabs';

import { Icon } from '@/components/ui';
import { C } from '@/theme';

const TABS = [
  { name: 'index', title: 'Today', icon: 'house.fill' },
  { name: 'week', title: 'Week', icon: 'calendar' },
  { name: 'grocery', title: 'Grocery', icon: 'cart.fill' },
  { name: 'coach', title: 'Coach', icon: 'sparkles' },
  { name: 'you', title: 'You', icon: 'person.fill' },
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.mute,
        tabBarStyle: { backgroundColor: 'rgba(22,22,24,0.97)', borderTopColor: C.line, height: 88, paddingTop: 8 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}>
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color }) => <Icon name={t.icon} size={22} color={String(color)} /> }}
        />
      ))}
    </Tabs>
  );
}
