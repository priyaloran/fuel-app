import { useState } from 'react';
import { Switch, TextInput, View } from 'react-native';

import { Body, Button, Card, H2, Header, Icon, Screen, Small, s } from '@/components/ui';
import { DEFAULT_TARGETS, type Macros } from '@/data/plan';
import { connectHealth } from '@/lib/health';
import { REMINDERS, disableReminders, enableReminders } from '@/lib/notifications';
import { onTrackLast7, useStore } from '@/lib/store';
import { C } from '@/theme';

const FIELDS: [keyof Macros, string, string][] = [
  ['kcal', 'Calories', 'kcal'],
  ['p', 'Protein', 'g'],
  ['c', 'Carbs', 'g'],
  ['f', 'Fat', 'g'],
];

const fmt = (h: number, m: number) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;

export default function You() {
  const { state, update } = useStore();
  const [note, setNote] = useState('');

  const setTarget = (k: keyof Macros, v: string) => {
    const n = parseInt(v.replace(/\D/g, ''), 10);
    update((st) => ({ ...st, targets: { ...st.targets, [k]: Number.isFinite(n) ? n : 0 } }));
  };

  const toggleReminders = async (on: boolean) => {
    if (on) {
      const ok = await enableReminders();
      setNote(ok ? '' : 'Notifications are off for Fuel. Turn them on in iPhone Settings.');
      update((st) => ({ ...st, reminders: ok }));
    } else {
      await disableReminders();
      update((st) => ({ ...st, reminders: false }));
    }
  };

  const linkHealth = async () => {
    const ok = await connectHealth().catch(() => false);
    setNote(ok ? '' : 'Apple Health is only available in the installed iPhone app.');
    update((st) => ({ ...st, health: ok }));
  };

  return (
    <Screen>
      <Header kicker={`On track ${onTrackLast7(state)} of the last 7 days`} title="You" />

      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <H2 style={{ flex: 1, fontSize: 16 }}>Daily targets</H2>
          <Small>Same every day</Small>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FIELDS.map(([k, label, unit]) => (
            <View key={k} style={{ flex: 1, backgroundColor: C.raised, borderRadius: 16, padding: 10, gap: 2 }}>
              <Small style={{ fontSize: 12 }}>{label}</Small>
              <TextInput
                value={String(state.targets[k])}
                onChangeText={(v) => setTarget(k, v)}
                keyboardType="number-pad"
                style={{ color: C.ink, fontSize: 20, fontWeight: '800', padding: 0 }}
                accessibilityLabel={`${label} target`}
              />
              <Small style={{ fontSize: 11 }}>{unit}</Small>
            </View>
          ))}
        </View>
        <Button label="Reset to plan" kind="ghost" onPress={() => update((st) => ({ ...st, targets: DEFAULT_TARGETS }))} />
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <Icon name="heart.text.square.fill" color={C.accent} />
          <View style={{ flex: 1 }}>
            <H2 style={{ fontSize: 16 }}>CalAI via Apple Health</H2>
            <Small>{state.health ? 'Connected. Meals you log in CalAI fill your rings.' : 'Turn on Apple Health in CalAI settings first.'}</Small>
          </View>
        </View>
        <Button label={state.health ? 'Reconnect' : 'Connect Apple Health'} kind={state.health ? 'ghost' : 'primary'} onPress={linkHealth} />
      </Card>

      <Card style={{ gap: 10 }}>
        <View style={s.row}>
          <Icon name="bell.fill" color={C.accent} />
          <H2 style={{ flex: 1, fontSize: 16 }}>Daily reminders</H2>
          <Switch value={state.reminders} onValueChange={toggleReminders} trackColor={{ true: C.accent, false: C.raised }} />
        </View>
        {REMINDERS.map((r) => (
          <View key={r.title} style={[s.row, { paddingVertical: 6, borderTopWidth: 1, borderTopColor: C.line }]}>
            <Small style={{ width: 70, color: C.ink, fontWeight: '700' }}>{fmt(r.hour, r.minute)}</Small>
            <Body style={{ flex: 1, fontSize: 14 }}>{r.title}</Body>
          </View>
        ))}
      </Card>

      {note ? <Small style={{ color: C.accent }}>{note}</Small> : null}

      <Small style={{ textAlign: 'center' }}>If big days ever feel out of control, a registered dietitian can really help.</Small>
    </Screen>
  );
}
