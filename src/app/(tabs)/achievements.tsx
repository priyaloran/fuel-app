import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Cupcake, LOOKS } from '@/components/cupcake';
import { Bar, Body, Button, Card, Chip, Glyph, H2, Kicker, Screen, Small, Title, TopBar, s, tap } from '@/components/ui';
import { CHEAT_CHOICES, MILESTONES, PART_LABEL, TREATS, dayParts, stats, statusOf, type DayParts } from '@/lib/achievements';
import { addDays, dateKey, fromKey, useStore } from '@/lib/store';
import { C, F, R } from '@/theme';

const short = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

/** Consistent days, streaks, milestones, and the cheat days they earn. */
export default function Achievements() {
  const { state, update } = useStore();
  const now = new Date();
  const st = stats(state, now);
  const parts = dayParts(state, now);
  const [planning, setPlanning] = useState(false);
  const [day, setDay] = useState(dateKey(addDays(now, 1)));
  const [treats, setTreats] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [help, setHelp] = useState(false);
  const every = state.cheatEvery;
  // The hero cupcake is the one from your highest milestone.
  const reached = MILESTONES.filter((m) => st.best >= m).length;
  const look = Math.max(0, reached - 1);

  const upcoming = Object.entries(state.cheatDays)
    .filter(([k]) => k >= dateKey(now))
    .sort(([a], [b]) => a.localeCompare(b));
  const options = Array.from({ length: 10 }, (_, i) => addDays(now, i)).filter((d) => !state.cheatDays[dateKey(d)]);

  const save = () => {
    tap();
    update((x) => ({ ...x, cheatDays: { ...x.cheatDays, [day]: { treats, note: note.trim() } } }));
    setPlanning(false);
    setTreats([]);
    setNote('');
  };
  const cancel = (k: string) =>
    update((x) => {
      const cheatDays = { ...x.cheatDays };
      delete cheatDays[k];
      return { ...x, cheatDays };
    });

  // Last four weeks, Monday first.
  const monday = addDays(now, -((now.getDay() + 6) % 7) - 21);
  const grid = Array.from({ length: 28 }, (_, i) => addDays(monday, i));

  return (
    <Screen>
      <Modal visible={help} transparent animationType="fade" onRequestClose={() => setHelp(false)}>
        <Pressable onPress={() => setHelp(false)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 22 }}>
          <Pressable onPress={() => {}} style={{ backgroundColor: C.surface, borderRadius: R.card, padding: 20, gap: 10, maxWidth: 440, width: '100%', alignSelf: 'center' }}>
            <View style={s.row}>
              <H2 style={{ flex: 1 }}>Today counts when</H2>
              <Small>{Object.values(parts).filter(Boolean).length}/5</Small>
            </View>
            {(Object.keys(PART_LABEL) as (keyof DayParts)[]).map((k) => (
              <View key={k} style={[s.row, { gap: 10 }]}>
                <View style={{ width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: parts[k] ? C.accent : C.raised }}>
                  {parts[k] ? <Glyph name="check" size={13} color={C.onAccent} stroke={3} /> : null}
                </View>
                <Body style={{ flex: 1, fontSize: 14, color: parts[k] ? C.ink : C.mute }}>{PART_LABEL[k]}</Body>
              </View>
            ))}
            <Small style={{ fontSize: 12 }}>Cravings you handle with your snack, a wait or the coach’s pick still count.</Small>
            <Button label="Got it" kind="ghost" onPress={() => setHelp(false)} />
          </Pressable>
        </Pressable>
      </Modal>

      <TopBar pill={`${st.total} consistent days`} />
      <Title style={{ fontSize: 34, lineHeight: 38, marginTop: 6 }}>Achievements</Title>

      {/* Streak */}
      <View style={{ backgroundColor: C.accent, borderRadius: R.card, padding: 20, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Cupcake size={104} lit={st.streak > 0} look={look} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 56, lineHeight: 58 }}>{st.streak}</Text>
          <View style={[s.row, { gap: 8 }]}>
            <Text style={{ color: C.onAccent, fontFamily: F.heavy, fontSize: 13, letterSpacing: 1 }}>DAY STREAK</Text>
            <Pressable
              onPress={() => (tap(), setHelp(true))}
              hitSlop={10}
              accessibilityLabel="What counts as a consistent day"
              style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.onAccent, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.accent, fontFamily: F.heavy, fontSize: 13 }}>?</Text>
            </Pressable>
          </View>
          <Small style={{ color: C.onAccent, fontSize: 12 }}>Best {st.best} · Total {st.total}</Small>
        </View>
      </View>

      {/* Cheat days */}
      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <H2 style={{ flex: 1 }}>Milestone cheat days</H2>
          <Kicker style={{ color: C.accent }}>{st.available} to plan</Kicker>
        </View>
        <Small style={{ fontSize: 13 }}>
          {every > 0
            ? `Every ${every} consistent days earns a cheat day. You plan it, you enjoy it, and it never breaks your streak. No making up for it the next day.`
            : 'Cheat days are off. Pick how often you want one below.'}
        </Small>
        <Kicker style={{ color: C.ink }}>One every</Kicker>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CHEAT_CHOICES.map((n) => (
            <Chip key={n} small label={n ? `${n} days` : 'Off'} on={every === n} onPress={() => update((x) => ({ ...x, cheatEvery: n }))} />
          ))}
        </View>
        {every > 0 ? (
          <View style={{ gap: 6 }}>
            <Bar value={every - st.toNext} goal={every} color={C.accent} />
            <Small style={{ fontSize: 12 }}>
              {st.toNext} more consistent {st.toNext === 1 ? 'day' : 'days'} to the next one
            </Small>
          </View>
        ) : null}

        {upcoming.map(([k, c]) => (
          <View key={k} style={[s.row, { backgroundColor: C.raised, borderRadius: 20, padding: 12, gap: 12 }]}>
            <Cupcake size={40} />
            <View style={{ flex: 1, gap: 2 }}>
              <Body style={{ fontFamily: F.bold }}>{short(fromKey(k))}</Body>
              <Small style={{ fontSize: 12 }} numberOfLines={2}>
                {[...c.treats, c.note].filter(Boolean).join(' · ') || 'Free day'}
              </Small>
            </View>
            <Chip small label="Cancel" onPress={() => cancel(k)} />
          </View>
        ))}

        {planning ? (
          <View style={{ gap: 12 }}>
            <Kicker style={{ color: C.ink }}>Which day?</Kicker>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {options.map((d) => (
                <Chip key={dateKey(d)} small label={dateKey(d) === dateKey(now) ? 'Today' : short(d)} on={day === dateKey(d)} onPress={() => setDay(dateKey(d))} />
              ))}
            </ScrollView>
            <Kicker style={{ color: C.ink }}>Make it yours</Kicker>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {TREATS.map((t) => (
                <Chip key={t} small label={t} on={treats.includes(t)} onPress={() => setTreats((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]))} />
              ))}
            </View>
            <TextInput value={note} onChangeText={setNote} placeholder="Anything else? (the place, who’s coming)" placeholderTextColor={C.mute} style={s.input} />
            <View style={[s.row, { gap: 8 }]}>
              <View style={{ flex: 1 }}>
                <Button label="Save my cheat day" onPress={save} />
              </View>
              <Button label="Cancel" kind="ghost" onPress={() => setPlanning(false)} />
            </View>
          </View>
        ) : st.available > 0 ? (
          <Button label="Plan my cheat day" onPress={() => (tap(), setPlanning(true))} />
        ) : null}
      </Card>

      {/* Calendar */}
      <Card style={{ gap: 12 }}>
        <H2>Last 4 weeks</H2>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <Kicker key={i} style={{ width: 36, textAlign: 'center', fontSize: 10 }}>
              {d}
            </Kicker>
          ))}
        </View>
        {[0, 1, 2, 3].map((w) => (
          <View key={w} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {grid.slice(w * 7, w * 7 + 7).map((d) => {
              const status = statusOf(state, d, now);
              return (
                <View
                  key={dateKey(d)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: status === 'done' ? C.accent : status === 'cheat' ? C.white : C.raised,
                    borderWidth: status === 'today' ? 1.5 : 0,
                    borderColor: C.accent,
                    opacity: status === 'future' ? 0.35 : 1,
                  }}>
                  {status === 'cheat' ? (
                    <Cupcake size={22} lit={false} />
                  ) : (
                    <Text style={{ fontFamily: F.bold, fontSize: 12, color: status === 'done' ? C.onAccent : C.ink }}>{d.getDate()}</Text>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </Card>

      {/* Milestones */}
      <Card style={{ gap: 12 }}>
        <H2>Milestones</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {MILESTONES.map((m, i) => {
            const hit = st.best >= m;
            return (
              <View key={m} style={{ width: '30%', flexGrow: 1, alignItems: 'center', gap: 4, paddingVertical: 12, borderRadius: 20, backgroundColor: hit ? C.accent : C.raised }}>
                <Cupcake size={52} look={i % LOOKS.length} lit={hit} dim={!hit} />
                <Text style={{ fontFamily: F.display, fontSize: 22, color: hit ? C.onAccent : C.mute }}>{m}</Text>
                <Text style={{ fontFamily: F.bold, fontSize: 11, color: hit ? C.onAccent : C.mute }}>{m === 1 ? 'DAY' : 'DAYS'}</Text>
              </View>
            );
          })}
        </View>
      </Card>
    </Screen>
  );
}
