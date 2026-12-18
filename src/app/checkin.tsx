import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Body, Button, Card, Chip, Food3D, Glyph, H2, Kicker, Num, Small, Title, s, tap } from '@/components/ui';
import { WEEK, dayIndex, macrosOf, mealById } from '@/data/plan';
import { useStore, type Craving } from '@/lib/store';
import { C, F } from '@/theme';

const WANTS = ['Sweet', 'Salty', 'Crunchy', 'Something big', 'Just bored'];

function Scale({ label, value, onChange, low, high }: { label: string; value: number; onChange: (n: number) => void; low: string; high: string }) {
  return (
    <View style={{ gap: 8 }}>
      <H2 style={{ fontSize: 16 }}>{label}</H2>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => {
              tap();
              onChange(n);
            }}
            style={{ flex: 1, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: n === value ? C.accent : C.raised }}>
            <Num style={{ fontSize: 20, color: n === value ? C.onAccent : C.ink }}>{n}</Num>
          </Pressable>
        ))}
      </View>
      <View style={s.row}>
        <Small style={{ flex: 1, fontSize: 12 }}>{low}</Small>
        <Small style={{ fontSize: 12 }}>{high}</Small>
      </View>
    </View>
  );
}

export default function CheckIn() {
  const { update } = useStore();
  const [hunger, setHunger] = useState(3);
  const [stress, setStress] = useState(3);
  const [sleep, setSleep] = useState(7);
  const [want, setWant] = useState('Sweet');
  const snackId = WEEK[dayIndex()].meals.find((id) => mealById(id).slot === 'snack') ?? 'yogbowl';
  const snack = mealById(snackId);

  const save = (choice: Craving['choice']) => {
    update((st) => ({ ...st, cravings: [...st.cravings, { at: new Date().toISOString(), hunger, stress, sleep, want, choice }] }));
    router.back();
    if (choice === 'coach') router.push('/own-meal');
  };

  const tired = sleep < 6;
  const hungry = hunger >= 4;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 28, gap: 20, paddingBottom: 60 }}>
      <View style={{ gap: 4 }}>
        <Kicker>20 seconds. No judgment.</Kicker>
        <Title>Craving check-in</Title>
      </View>

      <Scale label="How hungry are you?" value={hunger} onChange={setHunger} low="Not really" high="Starving" />
      <Scale label="How stressed?" value={stress} onChange={setStress} low="Calm" high="A lot" />

      <View style={{ gap: 8 }}>
        <H2 style={{ fontSize: 16 }}>Sleep last night</H2>
        <View style={s.row}>
          <Chip label="−" onPress={() => setSleep((v) => Math.max(3, v - 0.5))} />
          <Num style={{ fontSize: 30, flex: 1, textAlign: 'center' }}>{sleep} h</Num>
          <Chip label="+" onPress={() => setSleep((v) => Math.min(11, v + 0.5))} />
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <H2 style={{ fontSize: 16 }}>What do you want?</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {WANTS.map((w) => (
            <Chip key={w} label={w} on={w === want} onPress={() => setWant(w)} />
          ))}
        </View>
      </View>

      <Card style={{ gap: 6, backgroundColor: C.raised }}>
        <Body style={{ fontFamily: F.bold }}>
          {hungry ? 'You are actually hungry. Eat, it is part of the plan.' : tired ? 'Low sleep makes cravings louder. This is normal.' : 'Cravings rise and fall in about 10 to 15 minutes.'}
        </Body>
        <Small>A big day is one day. The next normal meal is the win.</Small>
      </Card>

      <View style={{ gap: 10 }}>
        <H2 style={{ fontSize: 16 }}>Pick one</H2>
        <Option icon={snack.id} title={`Have your planned snack now`} detail={`${snack.name} · ${macrosOf(snack).kcal} kcal`} onPress={() => save('snack')} />
        <Option icon="water" title="Wait 10 minutes with water" detail="Then decide. Either answer is fine." onPress={() => save('wait')} />
        <Option icon="ownmeal" title="Eat something else and log it" detail="See what shifts so you stay on track" onPress={() => save('coach')} />
      </View>

      <Button label="Just log it" kind="ghost" onPress={() => save('none')} />
    </ScrollView>
  );
}

function Option({ icon, title, detail, onPress }: { icon: string; title: string; detail: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={[s.row, { backgroundColor: C.surface, borderRadius: 20, padding: 14 }]}>
      <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' }}>
        <Food3D id={icon} size={32} bob={false} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Body style={{ fontFamily: F.bold }}>{title}</Body>
        <Small style={{ fontSize: 12 }}>{detail}</Small>
      </View>
      <Glyph name="chevron" size={14} color={C.mute} />
    </Pressable>
  );
}
