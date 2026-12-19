import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Body, Button, Chip, Display, Food3D, Glyph, H2, Kicker, Logo, Small, Stepper, fmtTime, s, tap } from '@/components/ui';
import { DEFAULT_ALERTS, thisWeek, useStore, type Reminder, type State } from '@/lib/store';
import {
  DEFAULT_PROFILE, DIETS, FITNESS, FOOD_DISLIKES, FOOD_LIKES, GOALS, isRest, targetsFor, trainingFor, workoutClock, type Profile,
} from '@/lib/profile';
import { buildWeek, nextMonday, weekKey } from '@/lib/taste';
import { C, F, R } from '@/theme';

const STEPS = ['name', 'goals', 'body', 'activity', 'diet', 'food', 'fitness', 'schedule', 'coach', 'summary'] as const;
type Step = (typeof STEPS)[number];

const toggle = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
const at = (h: number, m: number, plus = 0) => {
  const t = h * 60 + m + plus;
  return { hour: Math.floor(t / 60) % 24, minute: t % 60 };
};

/** Reminder times that follow their day. Custom reminders they added stay as they are. */
function alertsFor(p: Profile, current: Reminder[]): Reminder[] {
  const w = p.wake;
  const times: Record<string, { hour: number; minute: number }> = {
    breakfast: at(w.hour, w.minute, 30),
    supplements: at(w.hour, w.minute, 60),
    lunch: p.workoutWhen === 'Lunch' ? { hour: 13, minute: 15 } : { hour: 12, minute: 30 },
    water: { hour: 15, minute: 0 },
    dinner: p.workoutWhen === 'Evening' ? { hour: 19, minute: 30 } : { hour: 19, minute: 0 },
  };
  const base = DEFAULT_ALERTS.map((a) => ({ ...a, ...times[a.id] }));
  return [...base, ...current.filter((a) => a.id.startsWith('custom-'))];
}

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { state, update } = useStore();
  const [p, setP] = useState<Profile>(state.profile ?? DEFAULT_PROFILE);
  const [i, setI] = useState(0);
  const step: Step = STEPS[i];
  const set = (patch: Partial<Profile>) => setP((x) => ({ ...x, ...patch }));
  const t = useMemo(() => targetsFor(p), [p]);
  const training = useMemo(() => trainingFor(p), [p]);

  const canNext =
    step === 'name' ? p.name.trim().length > 0 : step === 'goals' ? p.goals.length > 0 : step === 'body' ? p.age >= 13 && p.weightLb >= 70 && p.heightIn >= 48 : true;

  const finish = () => {
    const profile: Profile = { ...p, name: p.name.trim(), training };
    update((st) => {
      const next: State = {
        ...st,
        profile,
        targets: { kcal: t.kcal, p: t.p, c: t.c, f: t.f },
        workoutTime: workoutClock(profile),
        alerts: alertsFor(profile, st.alerts),
        swaps: {},
      };
      const mon = thisWeek()[0];
      const nxt = nextMonday();
      return { ...next, plans: { ...next.plans, [weekKey(mon)]: buildWeek(next, mon), [weekKey(nxt)]: buildWeek(next, nxt) } };
    });
    router.replace('/');
  };

  const next = () => {
    tap();
    if (step === 'summary') finish();
    else setI((x) => Math.min(STEPS.length - 1, x + 1));
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 22, gap: 14 }}>
        <View style={[s.row, { justifyContent: 'space-between' }]}>
          {i > 0 ? (
            <Pressable onPress={() => (tap(), setI((x) => x - 1))} hitSlop={10} style={[s.row, { gap: 4 }]} accessibilityLabel="Back">
              <View style={{ transform: [{ rotate: '180deg' }] }}>
                <Glyph name="chevron" size={14} color={C.accent} stroke={2.6} />
              </View>
              <Kicker style={{ color: C.accent }}>Back</Kicker>
            </Pressable>
          ) : (
            <Logo size={30} />
          )}
          <View style={[s.row, { gap: 14 }]}>
            <Kicker>
              {i + 1} of {STEPS.length}
            </Kicker>
            {state.profile ? (
              <Pressable onPress={() => (tap(), router.back())} hitSlop={10} accessibilityLabel="Close without saving">
                <Glyph name="close" size={18} color={C.mute} />
              </Pressable>
            ) : null}
          </View>
        </View>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: C.surface, overflow: 'hidden' }}>
          <View style={{ width: `${((i + 1) / STEPS.length) * 100}%`, height: 6, backgroundColor: C.accent, borderRadius: 3 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 40, gap: 20 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {step === 'name' ? (
          <>
            <View style={{ alignItems: 'center', gap: 8, marginTop: 10 }}>
              <Food3D id="wave" size={84} />
              <Display size={72}>FUEL</Display>
              <Body style={{ textAlign: 'center', color: C.mute }}>Two minutes of questions, then your meals, workouts, grocery list and reminders are built around you.</Body>
            </View>
            <Field label="What should we call you?">
              <TextInput value={p.name} onChangeText={(name) => set({ name })} placeholder="First name" placeholderTextColor={C.mute} style={s.input} autoFocus={Platform.OS !== 'web'} />
            </Field>
          </>
        ) : null}

        {step === 'goals' ? (
          <>
            <Head pic="goal" title="Your goals" sub="Pick everything that matters to you." />
            <Multi options={GOALS} value={p.goals} onChange={(goals) => set({ goals })} />
          </>
        ) : null}

        {step === 'body' ? (
          <>
            <Head pic="mood" title="About you" sub="Used only to set your calories and protein. Stays on your phone." />
            <Field label="Sex (for the calorie math)">
              <Single options={['Female', 'Male', 'Prefer not to say']} value={p.sex} onChange={(sex) => set({ sex: sex as Profile['sex'] })} />
            </Field>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Num label="Age" value={p.age} onChange={(age) => set({ age })} />
              <Num label="Weight (lb)" value={p.weightLb} onChange={(weightLb) => set({ weightLb })} />
            </View>
            <Field label="Height">
              <View style={[s.row, { justifyContent: 'space-between' }]}>
                <Stepper value={`${Math.floor(p.heightIn / 12)} ft`} onMinus={() => set({ heightIn: Math.max(48, p.heightIn - 12) })} onPlus={() => set({ heightIn: Math.min(90, p.heightIn + 12) })} />
                <Stepper value={`${p.heightIn % 12} in`} onMinus={() => set({ heightIn: Math.max(48, p.heightIn - 1) })} onPlus={() => set({ heightIn: Math.min(90, p.heightIn + 1) })} />
              </View>
            </Field>
          </>
        ) : null}

        {step === 'activity' ? (
          <>
            <Head pic="workout" title="Your week" sub="How active you are on a normal week." />
            <Field label="Workouts per week">
              <Single options={['0', '1', '2', '3', '4', '5', '6', '7']} value={String(p.trainDays)} onChange={(v) => set({ trainDays: Number(v) })} />
            </Field>
            <Field label="How long is a usual workout?">
              <Single options={['30 min', '45 min', '60 min', '90 min']} value={`${p.sessionMin} min`} onChange={(v) => set({ sessionMin: parseInt(v, 10) })} />
            </Field>
            <Field label="Your day job">
              <Single options={['Desk', 'On my feet', 'Physical']} value={p.job} onChange={(job) => set({ job: job as Profile['job'] })} />
            </Field>
          </>
        ) : null}

        {step === 'diet' ? (
          <>
            <Head pic="plant" title="How you eat" sub="Your meals only use foods that fit." />
            <Field label="Diet">
              <Single options={DIETS} value={p.diet} onChange={(diet) => set({ diet })} />
            </Field>
            {p.diet === 'Halal' || p.diet === 'Kosher' ? <Small>Buy {p.diet.toLowerCase()}-certified meat; the grocery list will remind you.</Small> : null}
            <Field label="Allergies (optional)">
              <TextInput value={p.allergies} onChangeText={(allergies) => set({ allergies })} placeholder="e.g. tree nuts, sesame" placeholderTextColor={C.mute} style={s.input} />
            </Field>
            <Field label="Meals a day">
              <Single options={['3', '4', '5']} value={String(p.mealsPerDay)} onChange={(v) => set({ mealsPerDay: Number(v) as Profile['mealsPerDay'] })} />
            </Field>
            <Field label="Time to cook on a weeknight">
              <Single options={['Under 10 min', '20 min', '30+ min', 'Batch cook']} value={p.cookTime} onChange={(cookTime) => set({ cookTime: cookTime as Profile['cookTime'] })} />
            </Field>
          </>
        ) : null}

        {step === 'food' ? (
          <>
            <Head pic="teriyaki" title="Food you love (and don’t)" sub="We plan more of the first and none of the second." />
            <Field label="You love">
              <Multi options={FOOD_LIKES} value={p.likes} onChange={(likes) => set({ likes })} />
            </Field>
            <Field label="Keep these out">
              <Multi options={FOOD_DISLIKES} value={p.dislikes} onChange={(dislikes) => set({ dislikes })} />
            </Field>
            <TextInput value={p.dislikeText} onChangeText={(dislikeText) => set({ dislikeText })} placeholder="Anything else? (e.g. cilantro, mushrooms)" placeholderTextColor={C.mute} style={s.input} />
            <Field label="Food budget">
              <Single options={['Cheap', 'Some', 'No limit']} value={p.budget} onChange={(budget) => set({ budget: budget as Profile['budget'] })} />
            </Field>
          </>
        ) : null}

        {step === 'fitness' ? (
          <>
            <Head pic="workout" title="How you like to move" sub="Your workouts are built from these." />
            <Field label="You enjoy">
              <Multi options={FITNESS} value={p.fitLikes} onChange={(fitLikes) => set({ fitLikes, fitDislikes: p.fitDislikes.filter((x) => !fitLikes.includes(x)) })} />
            </Field>
            <Field label="Not for you">
              <Multi options={FITNESS} value={p.fitDislikes} onChange={(fitDislikes) => set({ fitDislikes, fitLikes: p.fitLikes.filter((x) => !fitDislikes.includes(x)) })} />
            </Field>
            <Field label="Where">
              <Single options={['Gym', 'Home', 'Both']} value={p.gym} onChange={(gym) => set({ gym: gym as Profile['gym'] })} />
            </Field>
            <Field label="Style">
              <Single options={['Guided classes', 'On my own', 'Mix']} value={p.style} onChange={(style) => set({ style: style as Profile['style'] })} />
            </Field>
          </>
        ) : null}

        {step === 'schedule' ? (
          <>
            <Head pic="clock" title="Your schedule" sub="Meal times, workout time and reminders follow your day." />
            <Field label="You usually wake up at">
              <Stepper value={fmtTime(p.wake.hour, p.wake.minute)} onMinus={() => set({ wake: at(p.wake.hour, p.wake.minute, -30) })} onPlus={() => set({ wake: at(p.wake.hour, p.wake.minute, 30) })} />
            </Field>
            <Field label="Best time to work out">
              <Single options={['Morning', 'Lunch', 'Evening', 'Varies']} value={p.workoutWhen} onChange={(v) => set({ workoutWhen: v as Profile['workoutWhen'] })} />
            </Field>
            <View style={{ backgroundColor: C.surface, borderRadius: R.card, padding: 16, gap: 6, opacity: 0.8 }}>
              <View style={s.row}>
                <Glyph name="week" size={20} color={C.accent} />
                <H2 style={{ flex: 1 }}>Connect Google Calendar</H2>
                <View style={{ backgroundColor: C.raised, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
                  <Kicker style={{ fontSize: 10 }}>Coming soon</Kicker>
                </View>
              </View>
              <Small>Fuel will fit meals and workouts around your meetings and classes automatically.</Small>
            </View>
          </>
        ) : null}

        {step === 'coach' ? (
          <>
            <Head pic="sparkles" title="Want a coach?" sub="You can change this any time in You." />
            <CoachCard
              on={p.coach === 'ai'}
              onPress={() => set({ coach: 'ai' })}
              title="AI Coach"
              points={['Daily check-ins and why-today notes', 'Craving picks that adjust your day', 'Eating out and travel help', 'Answers nutrition questions']}
            />
            <CoachCard on={p.coach === 'none'} onPress={() => set({ coach: 'none' })} title="Just the plan" points={['Meals, workouts, grocery list and reminders', 'No coach messages']} />
          </>
        ) : null}

        {step === 'summary' ? (
          <>
            <View style={{ gap: 6 }}>
              <Kicker style={{ color: C.accent }}>{p.name ? `${p.name}, here’s your plan` : 'Your plan'}</Kicker>
              <Text style={{ color: C.ink, fontFamily: F.display, fontSize: 36, lineHeight: 38, textTransform: 'uppercase' }}>Built for you</Text>
            </View>
            <View style={{ backgroundColor: C.accent, borderRadius: R.card, padding: 18, gap: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                {(
                  [
                    ['kcal', t.kcal.toLocaleString()],
                    ['protein', `${t.p}g`],
                    ['carbs', `${t.c}g`],
                    ['fat', `${t.f}g`],
                  ] as const
                ).map(([label, v]) => (
                  <View key={label} style={{ alignItems: 'center' }}>
                    <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 24 }}>{v}</Text>
                    <Kicker style={{ color: C.onAccent, fontSize: 10 }}>{label}</Kicker>
                  </View>
                ))}
              </View>
              <Body style={{ color: C.onAccent, fontFamily: F.semi, fontSize: 14 }}>{t.why}</Body>
            </View>
            <View style={{ backgroundColor: C.surface, borderRadius: R.card, padding: 16, gap: 8 }}>
              <H2>Your training week</H2>
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, k) => (
                <View key={d} style={[s.row, { gap: 10 }]}>
                  <Kicker style={{ width: 34, color: isRest(training[k]) ? C.mute : C.accent }}>{d}</Kicker>
                  <Body style={{ flex: 1, fontSize: 14, color: isRest(training[k]) ? C.mute : C.ink }}>{training[k]}</Body>
                </View>
              ))}
            </View>
            <Small>
              {p.mealsPerDay} meals a day{p.diet !== 'No restrictions' ? `, ${p.diet.toLowerCase()}` : ''}
              {p.dislikes.length ? `, no ${p.dislikes.join(', ').toLowerCase()}` : ''}. Sunday dinner is a planned flex meal. You can edit everything later in You.
            </Small>
          </>
        ) : null}

        <Button label={step === 'summary' ? 'Start my plan' : step === 'name' ? 'Let’s go' : 'Next'} onPress={() => canNext && next()} kind={canNext ? 'primary' : 'ghost'} />
        {['food', 'fitness', 'diet'].includes(step) ? (
          <Pressable onPress={next} style={{ alignItems: 'center' }}>
            <Small>Skip for now</Small>
          </Pressable>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Head({ pic, title, sub }: { pic: string; title: string; sub: string }) {
  return (
    <View style={[s.row, { alignItems: 'flex-end', marginTop: 4 }]}>
      <View style={{ flex: 1, gap: 6 }}>
        <Text style={{ color: C.ink, fontFamily: F.display, fontSize: 34, lineHeight: 36, textTransform: 'uppercase' }}>{title}</Text>
        <Small>{sub}</Small>
      </View>
      <Food3D id={pic} size={64} />
    </View>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <Kicker style={{ color: C.ink }}>{label}</Kicker>
      {children}
    </View>
  );
}

function Multi({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => (
        <Chip key={o} label={o} on={value.includes(o)} onPress={() => onChange(toggle(value, o))} />
      ))}
    </View>
  );
}

function Single({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => (
        <Chip key={o} label={o} on={value === o} onPress={() => onChange(o)} />
      ))}
    </View>
  );
}

function Num({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <View style={{ flex: 1, gap: 10 }}>
      <Kicker style={{ color: C.ink }}>{label}</Kicker>
      <TextInput
        value={value ? String(value) : ''}
        onChangeText={(v) => onChange(parseInt(v.replace(/\D/g, ''), 10) || 0)}
        keyboardType="number-pad"
        accessibilityLabel={label}
        style={[s.input, { fontFamily: F.display, fontSize: 22 }]}
      />
    </View>
  );
}

function CoachCard({ on, onPress, title, points }: { on: boolean; onPress: () => void; title: string; points: string[] }) {
  return (
    <Pressable onPress={() => (tap(), onPress())} style={{ backgroundColor: on ? C.accent : C.surface, borderRadius: R.card, padding: 18, gap: 10 }}>
      <View style={s.row}>
        <Text style={{ flex: 1, color: on ? C.onAccent : C.ink, fontFamily: F.display, fontSize: 22, textTransform: 'uppercase' }}>{title}</Text>
        <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.onAccent : 'transparent', borderWidth: on ? 0 : 2, borderColor: 'rgba(255,255,255,0.25)' }}>
          {on ? <Glyph name="check" size={14} color={C.accent} stroke={3} /> : null}
        </View>
      </View>
      {points.map((x) => (
        <Body key={x} style={{ color: on ? C.onAccent : C.ink, fontSize: 14 }}>
          · {x}
        </Body>
      ))}
    </Pressable>
  );
}
