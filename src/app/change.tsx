import { router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, Food3D, Glyph, H2, Kicker, Small, Title, s, tap } from '@/components/ui';
import { SLOT_LABEL, macrosOf, mealById } from '@/data/plan';
import { CUISINES, REASONS, mapsUrl, quickFix, travelTips, type Dish, type TripInfo } from '@/lib/change';
import { ownMealImpact, type Impact } from '@/lib/coach';
import { dateKey, plannedMeals, useStore, type OwnMeal } from '@/lib/store';
import { C, F, R } from '@/theme';

export default function ChangeOfPlans() {
  const { state, update } = useStore();
  const key = dateKey();
  const meals = plannedMeals(state);
  const taken = new Set((state.own[key] ?? []).map((o) => o.replaces));
  const eaten = new Set(state.eaten[key] ?? []);
  const choices = meals.map((id, i) => ({ id, i })).filter(({ id, i }) => !taken.has(i) && !eaten.has(id));
  const firstMain = choices.find(({ id }) => ['lunch', 'dinner'].includes(mealById(id).slot)) ?? choices[0];

  const [reason, setReason] = useState<string | null>(null);
  const [index, setIndex] = useState<number | null>(firstMain?.i ?? null);
  const [area, setArea] = useState('');
  const [cuisine, setCuisine] = useState<string | null>(null);
  const [trip, setTrip] = useState<TripInfo>({ when: 'Today', length: 'A few hours', part: 'Afternoon', how: 'Car' });
  const [tripPlan, setTripPlan] = useState<ReturnType<typeof travelTips> | null>(null);
  const [impact, setImpact] = useState<Impact | null>(null);
  const [done, setDone] = useState('');

  const r = REASONS.find((x) => x.id === reason);
  const slot = index !== null ? mealById(meals[index]).slot : 'dinner';

  const logDish = (d: Dish) => {
    const own: OwnMeal = { id: `out-${Date.now()}`, name: `${d.name} (out)`, kcal: d.kcal, p: d.p, c: d.c, f: d.f, replaces: index };
    setImpact(ownMealImpact(state, own));
    update((st) => ({ ...st, own: { ...st.own, [key]: [...(st.own[key] ?? []), own] } }));
  };

  const swapIn = (id: string) => {
    if (index === null) return;
    update((st) => ({ ...st, swaps: { ...st.swaps, [`${key}:${index}`]: id } }));
    setDone(`${SLOT_LABEL[slot]} is now ${mealById(id).name.toLowerCase()}.`);
  };

  // Result after logging a restaurant dish
  if (impact) {
    return (
      <Page kicker="Logged · here’s what changes" title="All set">
        <Card lilac>
          <Text style={{ color: C.onAccent, fontFamily: F.display, fontSize: 21, lineHeight: 26, textTransform: 'uppercase' }}>{impact.headline}</Text>
        </Card>
        {[...impact.today, ...impact.week].map((x) => (
          <Line key={x} text={x} />
        ))}
        <Button label="Back to today" onPress={() => router.back()} />
      </Page>
    );
  }

  // Step 1: why
  if (!r) {
    return (
      <Page kicker="Can’t have the planned meal?" title="Change of plans">
        <Small>Pick what’s going on. The app finds what to eat instead and keeps the day on track.</Small>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12, columnGap: 10 }}>
          {REASONS.map((x) => (
            <Pressable
              key={x.id}
              onPress={() => (tap(), setReason(x.id))}
              style={({ pressed }) => ({ width: '31%', backgroundColor: C.surface, borderRadius: 24, padding: 12, alignItems: 'center', gap: 6, transform: [{ scale: pressed ? 0.96 : 1 }] })}>
              <Food3D id={x.pic} size={46} bob={false} />
              <Text style={{ color: C.ink, fontFamily: F.bold, fontSize: 13, textAlign: 'center' }}>{x.label}</Text>
              <Text style={{ color: C.mute, fontFamily: F.body, fontSize: 11, textAlign: 'center' }}>{x.blurb}</Text>
            </Pressable>
          ))}
        </View>
        <Button label="Cancel" kind="ghost" onPress={() => router.back()} />
      </Page>
    );
  }

  const whichMeal =
    r.id !== 'travel' ? (
      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Which meal?</Kicker>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {choices.map(({ id, i }) => (
            <Chip key={i} small label={`${SLOT_LABEL[mealById(id).slot]}: ${mealById(id).name}`} on={index === i} onPress={() => setIndex(i)} />
          ))}
        </View>
      </View>
    ) : null;

  return (
    <Page kicker="Change of plans" title={r.label} pic={r.pic} onBack={() => (setReason(null), setTripPlan(null), setDone(''))}>
      {whichMeal}

      {r.id === 'eatout' ? (
        <>
          <View style={{ gap: 8 }}>
            <Kicker style={{ color: C.ink }}>Where are you?</Kicker>
            <TextInput value={area} onChangeText={setArea} placeholder="Neighborhood, city or address" placeholderTextColor={C.mute} style={s.input} />
          </View>
          <View style={{ gap: 8 }}>
            <Kicker style={{ color: C.ink }}>What kind of food?</Kicker>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {Object.keys(CUISINES).map((c) => (
                <Chip key={c} small label={c} on={cuisine === c} onPress={() => setCuisine(c)} />
              ))}
            </View>
          </View>
          {cuisine ? (
            <>
              {area.trim() ? (
                <Button label={`Find ${cuisine.toLowerCase()} spots near ${area.trim()}`} kind="ghost" onPress={() => Linking.openURL(mapsUrl(cuisine, area.trim())).catch(() => {})} />
              ) : null}
              <Kicker style={{ color: C.accent }}>What to order</Kicker>
              {CUISINES[cuisine].map((d) => (
                <Card key={d.name} style={{ gap: 8 }}>
                  <View style={s.row}>
                    <H2 style={{ flex: 1 }}>{d.name}</H2>
                    <Small>{d.kcal} kcal</Small>
                  </View>
                  <Body style={{ fontSize: 14 }}>{d.order}</Body>
                  <Small style={{ fontSize: 12 }}>
                    About {d.p} g protein · {d.c} g carbs · {d.f} g fat
                  </Small>
                  <Button label="I’ll have this" kind="dark" onPress={() => logDish(d)} />
                </Card>
              ))}
              <Small style={{ textAlign: 'center' }}>Restaurant numbers are estimates. The AI coach will find dishes on real nearby menus later.</Small>
            </>
          ) : null}
        </>
      ) : null}

      {r.id === 'travel' && !tripPlan ? (
        <>
          <Ask label="When?" options={['Today', 'Tomorrow', 'Later this week']} value={trip.when} onPick={(when) => setTrip({ ...trip, when })} />
          <Ask label="How long?" options={['A few hours', '1 day', '2–4 days', '5+ days']} value={trip.length} onPick={(length) => setTrip({ ...trip, length })} />
          <Ask label="What part of the day?" options={['Morning', 'Afternoon', 'Evening', 'All day']} value={trip.part} onPick={(part) => setTrip({ ...trip, part })} />
          <Ask label="How are you traveling?" options={['Car', 'Plane', 'Train', 'Bus']} value={trip.how} onPick={(how) => setTrip({ ...trip, how })} />
          <Button label="Get my travel food plan" onPress={() => setTripPlan(travelTips(trip))} />
        </>
      ) : null}

      {tripPlan
        ? tripPlan.map((sec) => (
            <Card key={sec.title} style={{ gap: 10 }}>
              <H2>{sec.title}</H2>
              {sec.tips.map((t) => (
                <Line key={t} text={t} />
              ))}
            </Card>
          ))
        : null}

      {!['eatout', 'travel'].includes(r.id) && index !== null
        ? (() => {
            const fix = quickFix(r.id, slot, (id) => id === meals[index] || state.ratings[id] === 'nope');
            const m = fix.swap ? mealById(fix.swap) : null;
            return (
              <>
                <Card lilac style={{ gap: 8 }}>
                  <Kicker style={{ color: C.onAccent }}>Coach tip</Kicker>
                  <Body style={{ color: C.onAccent, fontFamily: F.semi }}>{fix.tip}</Body>
                </Card>
                {m && !done ? (
                  <Card style={[s.row, { gap: 12 }]}>
                    <Food3D id={m.id} size={52} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Kicker style={{ fontSize: 10, color: C.accent }}>Instead</Kicker>
                      <Body style={{ fontFamily: F.bold }}>{m.name}</Body>
                      <Small style={{ fontSize: 12 }}>
                        {macrosOf(m).kcal} kcal · {macrosOf(m).p} g protein{m.minutes ? ` · ${m.minutes} min` : ''}
                      </Small>
                    </View>
                  </Card>
                ) : null}
                {m && !done ? <Button label="Swap it in" onPress={() => swapIn(m.id)} /> : null}
                {done ? <Line text={done} /> : null}
              </>
            );
          })()
        : null}

      <Button label={done || tripPlan ? 'Back to today' : 'Cancel'} kind={done || tripPlan ? 'primary' : 'ghost'} onPress={() => router.back()} />
    </Page>
  );
}

function Page({ kicker, title, pic, onBack, children }: { kicker: string; title: string; pic?: string; onBack?: () => void; children: React.ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 26, gap: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      {onBack ? (
        <Pressable onPress={() => (tap(), onBack())} style={[s.row, { gap: 6 }]} hitSlop={8}>
          <View style={{ transform: [{ rotate: '180deg' }] }}>
            <Glyph name="chevron" size={14} color={C.accent} stroke={2.6} />
          </View>
          <Kicker style={{ color: C.accent }}>All reasons</Kicker>
        </Pressable>
      ) : null}
      <View style={[s.row, { alignItems: 'flex-end' }]}>
        <View style={{ flex: 1, gap: 6 }}>
          <Kicker>{kicker}</Kicker>
          <Title style={{ fontSize: 34, lineHeight: 36 }}>{title}</Title>
        </View>
        {pic ? <Food3D id={pic} size={56} /> : null}
      </View>
      {children}
    </ScrollView>
  );
}

function Ask({ label, options, value, onPick }: { label: string; options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <View style={{ gap: 8 }}>
      <Kicker style={{ color: C.ink }}>{label}</Kicker>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((o) => (
          <Chip key={o} small label={o} on={o === value} onPress={() => onPick(o)} />
        ))}
      </View>
    </View>
  );
}

function Line({ text }: { text: string }) {
  return (
    <View style={[s.row, { alignItems: 'flex-start', gap: 10, backgroundColor: C.surface, borderRadius: R.row, padding: 12 }]}>
      <View style={{ marginTop: 2 }}>
        <Glyph name="check" size={16} color={C.accent} stroke={2.6} />
      </View>
      <Body style={{ flex: 1, fontSize: 14 }}>{text}</Body>
    </View>
  );
}
