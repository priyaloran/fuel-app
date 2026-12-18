import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, Food3D, Glyph, H2, Kicker, Small, Title, s } from '@/components/ui';
import { SLOT_LABEL, mealById } from '@/data/plan';
import { ownMealImpact, type Impact } from '@/lib/coach';
import { dateKey, plannedMeals, useStore, type OwnMeal } from '@/lib/store';
import { C, F } from '@/theme';

const FIELDS: ['kcal' | 'p' | 'c' | 'f', string][] = [
  ['kcal', 'Calories'],
  ['p', 'Protein g'],
  ['c', 'Carbs g'],
  ['f', 'Fat g'],
];

export default function OwnMealSheet() {
  const { state, update } = useStore();
  const key = dateKey();
  const meals = plannedMeals(state);
  const taken = new Set((state.own[key] ?? []).map((o) => o.replaces));
  const [name, setName] = useState('');
  const [vals, setVals] = useState({ kcal: '', p: '', c: '', f: '' });
  const [replaces, setReplaces] = useState<number | null>(null);
  const [impact, setImpact] = useState<Impact | null>(null);

  const num = (v: string) => Math.max(0, parseInt(v, 10) || 0);
  const ready = name.trim().length > 0 && num(vals.kcal) > 0;

  const submit = () => {
    const meal: OwnMeal = {
      id: `${Date.now()}`,
      name: name.trim(),
      kcal: num(vals.kcal),
      p: num(vals.p),
      c: num(vals.c),
      f: num(vals.f),
      replaces,
    };
    setImpact(ownMealImpact(state, meal));
    update((st) => ({ ...st, own: { ...st.own, [key]: [...(st.own[key] ?? []), meal] } }));
  };

  if (impact) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 18, paddingBottom: 60 }}>
        <View style={{ alignItems: 'center', gap: 6 }}>
          <Food3D id="sparkles" size={64} />
          <Kicker style={{ color: C.accent }}>Logged · here’s what changes</Kicker>
        </View>
        <Card lilac>
          <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 22, lineHeight: 27, textTransform: 'uppercase' }}>{impact.headline}</Text>
        </Card>
        {impact.today.length ? <Plan title="Today" items={impact.today} /> : null}
        {impact.week.length ? <Plan title="This week" items={impact.week} /> : null}
        <Small style={{ textAlign: 'center' }}>Never a low-calorie payback day. Small shifts only.</Small>
        <Button label="Got it" onPress={() => router.back()} />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={[s.row, { alignItems: 'flex-end' }]}>
        <View style={{ flex: 1, gap: 6 }}>
          <Kicker>Log anything</Kicker>
          <Title style={{ fontSize: 34, lineHeight: 36 }}>My own meal</Title>
        </View>
        <Food3D id="ownmeal" size={60} />
      </View>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>What did you have?</Kicker>
        <TextInput value={name} onChangeText={setName} placeholder="Sushi with friends" placeholderTextColor={C.mute} style={s.input} />
      </View>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Numbers (CalAI can tell you)</Kicker>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FIELDS.map(([k, label]) => (
            <View key={k} style={{ flex: 1, gap: 4 }}>
              <TextInput
                value={vals[k]}
                onChangeText={(v) => setVals((x) => ({ ...x, [k]: v.replace(/\D/g, '') }))}
                keyboardType="number-pad"
                placeholder="0"
                placeholderTextColor={C.mute}
                accessibilityLabel={label}
                style={[s.input, { textAlign: 'center', paddingHorizontal: 6 }]}
              />
              <Small style={{ fontSize: 11, textAlign: 'center' }}>{label}</Small>
            </View>
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Instead of</Kicker>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip small label="Nothing, it’s extra" on={replaces === null} onPress={() => setReplaces(null)} />
          {meals.map((id, i) =>
            taken.has(i) ? null : (
              <Chip key={i} small label={`${SLOT_LABEL[mealById(id).slot]}: ${mealById(id).name}`} on={replaces === i} onPress={() => setReplaces(i)} />
            ),
          )}
        </View>
      </View>

      <Button label="Log it" onPress={() => ready && submit()} kind={ready ? 'primary' : 'ghost'} />
      <Button label="Cancel" kind="ghost" onPress={() => router.back()} />
    </ScrollView>
  );
}

function Plan({ title, items }: { title: string; items: string[] }) {
  return (
    <Card style={{ gap: 10 }}>
      <H2>{title}</H2>
      {items.map((x) => (
        <View key={x} style={[s.row, { alignItems: 'flex-start', gap: 10 }]}>
          <View style={{ marginTop: 2 }}>
            <Glyph name="check" size={16} color={C.accent} stroke={2.6} />
          </View>
          <Body style={{ flex: 1, fontSize: 14 }}>{x}</Body>
        </View>
      ))}
    </Card>
  );
}
