import { router } from 'expo-router';
import { View } from 'react-native';

import { Body, Button, Card, H2, Header, Icon, Screen, Small, s } from '@/components/ui';
import { mealById } from '@/data/plan';
import { cravingPatterns } from '@/lib/patterns';
import { plannedMeals, useStore } from '@/lib/store';
import { C } from '@/theme';

const EATING_OUT = [
  'Pick a protein first: grilled chicken, steak, fish or shrimp.',
  'Add one carb you actually want, and veg for volume.',
  'Sauces and dressings on the side.',
  'Eat slowly and stop when you are satisfied, not stuffed.',
  'No making up for it tomorrow. Normal day.',
];

export default function Coach() {
  const { state } = useStore();
  const patterns = cravingPatterns(state.cravings);
  const meals = plannedMeals(state);

  return (
    <Screen>
      <Header kicker="Your plan, your patterns" title="Coach" />

      <Card style={{ gap: 10 }}>
        <View style={s.row}>
          <Icon name="sparkles" color={C.accent} />
          <H2 style={{ flex: 1, fontSize: 16 }}>Patterns spotted</H2>
        </View>
        {patterns.length ? (
          patterns.map((p) => (
            <Body key={p} style={{ fontSize: 14 }}>
              {p}
            </Body>
          ))
        ) : (
          <Small>Log {Math.max(0, 3 - state.cravings.length)} more craving check-ins and patterns show up here.</Small>
        )}
      </Card>

      <View style={{ gap: 10 }}>
        <H2 style={{ fontSize: 16 }}>Swap a meal today</H2>
        {meals
          .filter((id) => mealById(id).slot !== 'treat')
          .map((id, i) => (
            <Button
              key={`${id}-${i}`}
              kind="ghost"
              icon={mealById(id).icon}
              label={mealById(id).name}
              onPress={() => router.push({ pathname: '/meal/[id]', params: { id, index: String(meals.indexOf(id)) } })}
            />
          ))}
      </View>

      <Button label="I have a craving" icon="waveform.path.ecg" onPress={() => router.push('/checkin')} />

      <Card style={{ gap: 8 }}>
        <View style={s.row}>
          <Icon name="fork.knife" color={C.accent} />
          <H2 style={{ flex: 1, fontSize: 16 }}>Eating out</H2>
        </View>
        {EATING_OUT.map((t) => (
          <Body key={t} style={{ fontSize: 14 }}>
            {t}
          </Body>
        ))}
      </Card>

      <Card style={{ gap: 6, backgroundColor: C.raised }}>
        <Body style={{ fontWeight: '700' }}>Chat with your AI coach is coming next</Body>
        <Small>It needs a small private server so your AI key never sits inside the app. That is the next build step.</Small>
      </Card>
    </Screen>
  );
}
