import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, TextInput, View } from 'react-native';

import { CheckInCard } from '@/components/checkin-card';
import { Cupcake } from '@/components/cupcake';
import { Body, Button, Card, Food3D, Glyph, H2, Header, Kicker, Screen, Small, Stepper, TopBar, fmtTime, s, tap } from '@/components/ui';
import { DEFAULT_TARGETS, MEALS, type Macros } from '@/data/plan';
import { stats } from '@/lib/achievements';
import { connectHealth } from '@/lib/health';
import { disableReminders, scheduleReminders } from '@/lib/notifications';
import { cravingPatterns } from '@/lib/patterns';
import { useStore, type Reminder, type State } from '@/lib/store';
import { C, F } from '@/theme';

const FIELDS: [keyof Macros, string, string][] = [
  ['kcal', 'Kcal', 'per day'],
  ['p', 'Protein', 'g'],
  ['c', 'Carbs', 'g'],
  ['f', 'Fat', 'g'],
];

const shift = (h: number, m: number, by: number) => {
  const t = (h * 60 + m + by + 1440) % 1440;
  return { hour: Math.floor(t / 60), minute: t % 60 };
};

export default function You() {
  const { state, update } = useStore();
  const [note, setNote] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [time, setTime] = useState({ hour: 10, minute: 0 });
  const patterns = cravingPatterns(state.cravings);
  const wins = stats(state);
  const rated = MEALS.filter((m) => state.ratings[m.id]).sort((a, b) => Number(state.ratings[b.id] === 'love') - Number(state.ratings[a.id] === 'love')).slice(0, 6);

  const setTarget = (k: keyof Macros, v: string) => {
    const n = parseInt(v.replace(/\D/g, ''), 10);
    update((st) => ({ ...st, targets: { ...st.targets, [k]: Number.isFinite(n) ? n : 0 } }));
  };

  // Any change to the list reschedules when reminders are on.
  const setAlerts = (fn: (a: Reminder[]) => Reminder[]) =>
    update((st) => {
      const next: State = { ...st, alerts: fn(st.alerts) };
      if (st.reminders) scheduleReminders(next.alerts).catch(() => {});
      return next;
    });

  const toggleAll = async (on: boolean) => {
    if (on) {
      const ok = await scheduleReminders(state.alerts).catch(() => false);
      setNote(ok ? '' : 'Reminders work in the installed iPhone app. If you’re on the phone, allow notifications for Fuel in Settings.');
      update((st) => ({ ...st, reminders: ok }));
    } else {
      await disableReminders();
      update((st) => ({ ...st, reminders: false }));
    }
  };

  const linkHealth = async () => {
    const ok = await connectHealth().catch(() => false);
    setNote(ok ? '' : 'Apple Health works in the installed iPhone app.');
    update((st) => ({ ...st, health: ok }));
  };

  const addReminder = () => {
    if (!label.trim()) return;
    setAlerts((a) => [...a, { id: `custom-${Date.now()}`, label: label.trim(), ...time, on: true }].sort((x, y) => x.hour * 60 + x.minute - (y.hour * 60 + y.minute)));
    setLabel('');
    setAdding(false);
  };

  return (
    <Screen>
      <TopBar />
      <Header kicker="Profile, achievements, check-in" title="You" />

      {/* Achievements */}
      <Pressable onPress={() => (tap(), router.push('/achievements'))} accessibilityLabel="Open achievements">
        <View style={{ backgroundColor: C.accent, borderRadius: 28, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Cupcake size={62} lit={wins.streak > 0} />
          <View style={{ flex: 1, gap: 2 }}>
            <Kicker style={{ color: C.onAccent }}>Achievements</Kicker>
            <H2 style={{ color: C.onAccent }}>
              {wins.streak} day streak
            </H2>
            <Small style={{ color: C.onAccent, fontSize: 12 }}>
              {wins.available > 0 ? `${wins.available} cheat day${wins.available > 1 ? 's' : ''} to plan` : `${wins.toNext} more days to your next cheat day`}
            </Small>
          </View>
          <Glyph name="chevron" size={16} color={C.onAccent} />
        </View>
      </Pressable>

      {state.profile ? (
        <Card style={{ gap: 12 }}>
          <View style={s.row}>
            <H2 style={{ flex: 1 }}>{state.profile.name || 'Your profile'}</H2>
            <Kicker style={{ color: C.accent }}>{state.profile.diet}</Kicker>
          </View>
          <Small style={{ fontSize: 13 }}>
            {[state.profile.goals.join(', '), `trains ${state.profile.trainDays}x a week`, `${state.profile.mealsPerDay} meals a day`].filter(Boolean).join(' · ')}
          </Small>
          <View style={s.row}>
            <View style={{ flex: 1, gap: 2 }}>
              <Body style={{ fontFamily: F.bold }}>AI coach</Body>
              <Small style={{ fontSize: 12 }}>Explains your plan and helps with cravings</Small>
            </View>
            <Switch
              value={state.profile.coach !== 'none'}
              onValueChange={(on) => update((st) => (st.profile ? { ...st, profile: { ...st.profile, coach: on ? 'ai' : 'none' } } : st))}
              trackColor={{ true: C.accent, false: C.raised }}
              thumbColor={C.white}
              accessibilityLabel="AI coach on"
            />
          </View>
          <Button label="Retake questionnaire" kind="ghost" onPress={() => router.push('/onboarding')} />
        </Card>
      ) : null}

      <CheckInCard />

      <Pressable onPress={() => (tap(), router.push('/meals'))} accessibilityLabel="Open my meals">
        <Card style={{ gap: 12 }}>
          <View style={s.row}>
            <Glyph name="starFill" size={20} color={C.accent} />
            <H2 style={{ flex: 1 }}>My meals</H2>
            <Glyph name="chevron" size={14} color={C.mute} />
          </View>
          {rated.length ? (
            <View style={[s.row, { gap: 8 }]}>
              {rated.map((m) => (
                <View key={m.id} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: state.ratings[m.id] === 'love' ? C.accent : C.raised, alignItems: 'center', justifyContent: 'center', opacity: state.ratings[m.id] === 'love' ? 1 : 0.55 }}>
                  <Food3D id={m.id} size={30} bob={false} />
                </View>
              ))}
            </View>
          ) : null}
          <Small>Loved, not for you, and recipes picked for you.</Small>
        </Card>
      </Pressable>

      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <H2 style={{ flex: 1 }}>Daily targets</H2>
          <Small>Meals resize to match</Small>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {FIELDS.map(([k, name, unit]) => (
            <View key={k} style={{ flex: 1, backgroundColor: C.raised, borderRadius: 18, padding: 10, gap: 2 }}>
              <Kicker style={{ fontSize: 10 }}>{name}</Kicker>
              <TextInput
                value={String(state.targets[k])}
                onChangeText={(v) => setTarget(k, v)}
                keyboardType="number-pad"
                style={{ color: C.ink, fontSize: 19, fontFamily: F.display, padding: 0 }}
                accessibilityLabel={`${name} target`}
              />
              <Small style={{ fontSize: 11 }}>{unit}</Small>
            </View>
          ))}
        </View>
        <Button label="Reset to plan" kind="ghost" onPress={() => update((st) => ({ ...st, targets: DEFAULT_TARGETS }))} />
      </Card>

      <Card style={[s.row, { gap: 10 }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <H2>Workout time</H2>
          <Small>Shown on Today</Small>
        </View>
        <Stepper
          value={fmtTime(state.workoutTime.hour, state.workoutTime.minute)}
          onMinus={() => update((st) => ({ ...st, workoutTime: shift(st.workoutTime.hour, st.workoutTime.minute, -30) }))}
          onPlus={() => update((st) => ({ ...st, workoutTime: shift(st.workoutTime.hour, st.workoutTime.minute, 30) }))}
        />
      </Card>

      <Card style={{ gap: 4 }}>
        <View style={[s.row, { marginBottom: 6 }]}>
          <Glyph name="bell" color={C.accent} />
          <H2 style={{ flex: 1 }}>Daily reminders</H2>
          <Switch value={state.reminders} onValueChange={toggleAll} trackColor={{ true: C.accent, false: C.raised }} thumbColor={C.white} accessibilityLabel="Reminders on" />
        </View>
        {state.alerts.map((r) => (
          <View key={r.id} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.line, gap: 8 }}>
            <View style={s.row}>
              <Pressable onPress={() => (tap(), setEditing(editing === r.id ? null : r.id))} style={[s.row, { flex: 1 }]} accessibilityLabel={`Change ${r.label} time`}>
                <Body style={{ width: 78, fontFamily: F.bold, fontSize: 14, fontVariant: ['tabular-nums'], color: editing === r.id ? C.accent : C.ink }}>
                  {fmtTime(r.hour, r.minute)}
                </Body>
                <Body style={{ flex: 1, fontSize: 14, opacity: r.on ? 1 : 0.5 }}>{r.label}</Body>
              </Pressable>
              <Switch
                value={r.on}
                onValueChange={(on) => setAlerts((a) => a.map((x) => (x.id === r.id ? { ...x, on } : x)))}
                trackColor={{ true: C.accent, false: C.raised }} thumbColor={C.white}
                accessibilityLabel={`${r.label} reminder`}
              />
            </View>
            {editing === r.id ? (
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <Stepper
                  value={fmtTime(r.hour, r.minute)}
                  onMinus={() => setAlerts((a) => a.map((x) => (x.id === r.id ? { ...x, ...shift(x.hour, x.minute, -15) } : x)))}
                  onPlus={() => setAlerts((a) => a.map((x) => (x.id === r.id ? { ...x, ...shift(x.hour, x.minute, 15) } : x)))}
                />
                {r.id.startsWith('custom-') ? (
                  <Pressable hitSlop={8} onPress={() => (tap(), setAlerts((a) => a.filter((x) => x.id !== r.id)))} accessibilityLabel={`Delete ${r.label}`}>
                    <Glyph name="trash" size={20} color={C.mute} />
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>
        ))}
        {adding ? (
          <View style={{ gap: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.line }}>
            <TextInput value={label} onChangeText={setLabel} placeholder="Stretch, meal prep, creatine…" placeholderTextColor={C.mute} style={s.input} autoFocus />
            <View style={[s.row, { justifyContent: 'space-between' }]}>
              <Stepper
                value={fmtTime(time.hour, time.minute)}
                onMinus={() => setTime((t) => shift(t.hour, t.minute, -15))}
                onPlus={() => setTime((t) => shift(t.hour, t.minute, 15))}
              />
              <Button label="Add" onPress={addReminder} />
            </View>
          </View>
        ) : (
          <View style={{ paddingTop: 10 }}>
            <Button label="Add reminder" glyph="plus" kind="ghost" onPress={() => setAdding(true)} />
          </View>
        )}
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={{ gap: 2 }}>
          <H2>CalAI via Apple Health</H2>
          <Small>{state.health ? 'Connected. Meals you log in CalAI fill your rings.' : 'Turn on Apple Health in CalAI settings first.'}</Small>
        </View>
        <Button label={state.health ? 'Reconnect' : 'Connect Apple Health'} kind={state.health ? 'ghost' : 'primary'} onPress={linkHealth} />
      </Card>

      {patterns.length ? (
        <Card style={{ gap: 8 }}>
          <H2>Your craving patterns</H2>
          {patterns.map((p) => (
            <Body key={p} style={{ fontSize: 14 }}>
              {p}
            </Body>
          ))}
        </Card>
      ) : null}

      {note ? <Small style={{ color: C.accent }}>{note}</Small> : null}

      <Small style={{ textAlign: 'center' }}>If big days ever feel out of control, a registered dietitian can really help.</Small>
    </Screen>
  );
}
