import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Body, Button, Card, Chip, Glyph, H2, Kicker, Small, Title, s, tap } from '@/components/ui';
import { FOOD, RECIPE_PICS, type FoodKey } from '@/data/food';
import { ING, SLOT_LABEL, macrosOf, type Meal, type Slot } from '@/data/plan';
import { useStore } from '@/lib/store';
import { refreshNextWeek } from '@/lib/taste';
import { C, F, R } from '@/theme';

const SLOTS: Slot[] = ['breakfast', 'lunch', 'dinner', 'snack', 'treat'];

/** Add your own recipe. Macros come from the ingredients, the same way as every built-in recipe. */
export default function NewRecipe() {
  const { update } = useStore();
  const [name, setName] = useState('');
  const [slot, setSlot] = useState<Slot>('dinner');
  const [pic, setPic] = useState<string>('stirfry');
  const [minutes, setMinutes] = useState('20');
  const [items, setItems] = useState<[string, number][]>([]);
  const [find, setFind] = useState('');
  const [steps, setSteps] = useState('');

  const draft: Meal = { id: 'draft', name, slot, minutes: Number(minutes) || 0, icon: '', items, steps: [], pic, source: 'mine' };
  const m = macrosOf({ ...draft, id: `draft-${items.map(([k, q]) => k + q).join()}` });
  const matches = useMemo(() => {
    const q = find.trim().toLowerCase();
    return Object.entries(ING)
      .filter(([k, i]) => !items.some(([x]) => x === k) && (!q || i.name.toLowerCase().includes(q)))
      .slice(0, q ? 12 : 8);
  }, [find, items]);

  const canSave = name.trim().length > 1 && items.length > 0;
  const save = () => {
    if (!canSave) return;
    tap();
    const meal: Meal = {
      ...draft,
      id: `my-${Date.now()}`,
      name: name.trim(),
      steps: steps.split('\n').map((x) => x.trim()).filter(Boolean),
    };
    update((st) => refreshNextWeek({ ...st, myMeals: [...st.myMeals, meal], ratings: { ...st.ratings, [meal.id]: 'love' } }));
    router.back();
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 22, paddingTop: 30, gap: 18, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={[s.row, { alignItems: 'flex-start' }]}>
        <View style={{ flex: 1, gap: 6 }}>
          <Kicker>Your recipe</Kicker>
          <Title style={{ fontSize: 34, lineHeight: 38 }}>Add a meal</Title>
        </View>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Close">
          <Glyph name="close" size={20} color={C.mute} />
        </Pressable>
      </View>

      <TextInput value={name} onChangeText={setName} placeholder="Name (e.g. Mom’s chicken curry)" placeholderTextColor={C.mute} style={s.input} />

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>When do you eat it?</Kicker>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {SLOTS.map((x) => (
            <Chip key={x} small label={SLOT_LABEL[x]} on={slot === x} onPress={() => setSlot(x)} />
          ))}
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Pick a picture</Kicker>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {RECIPE_PICS.map((p) => (
            <Pressable
              key={p}
              onPress={() => (tap(), setPic(p))}
              accessibilityLabel={`Picture ${p}`}
              style={{ width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: pic === p ? C.accent : C.surface }}>
              <Image source={FOOD[p as FoodKey]} style={{ width: 36, height: 36 }} />
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <Card style={{ gap: 12 }}>
        <View style={s.row}>
          <H2 style={{ flex: 1 }}>Ingredients</H2>
          <Small>{items.length}</Small>
        </View>
        {items.map(([k, q], idx) => (
          <View key={k} style={[s.row, { gap: 8 }]}>
            <Body style={{ flex: 1, fontSize: 14 }} numberOfLines={1}>
              {ING[k].name}
            </Body>
            <TextInput
              value={String(q)}
              onChangeText={(v) => {
                const n = parseFloat(v.replace(',', '.'));
                setItems((x) => x.map((it, i) => (i === idx ? [it[0], Number.isFinite(n) ? n : 0] : it)));
              }}
              keyboardType="decimal-pad"
              style={[s.input, { width: 70, paddingVertical: 8, textAlign: 'center' }]}
              accessibilityLabel={`${ING[k].name} amount`}
            />
            <Small style={{ width: 44 }}>{ING[k].unit || 'each'}</Small>
            <Pressable onPress={() => setItems((x) => x.filter((_, i) => i !== idx))} hitSlop={8} accessibilityLabel={`Remove ${ING[k].name}`}>
              <Glyph name="trash" size={16} color={C.mute} />
            </Pressable>
          </View>
        ))}
        <TextInput value={find} onChangeText={setFind} placeholder="Search ingredients" placeholderTextColor={C.mute} style={s.input} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {matches.map(([k, i]) => (
            <Chip
              key={k}
              small
              label={`+ ${i.name}`}
              onPress={() => {
                setItems((x) => [...x, [k, i.unit === 'g' || i.unit === 'ml' ? 100 : 1]]);
                setFind('');
              }}
            />
          ))}
        </View>
      </Card>

      <View style={{ backgroundColor: C.accent, borderRadius: R.card, padding: 16, flexDirection: 'row', justifyContent: 'space-between' }}>
        {[
          ['kcal', String(m.kcal)],
          ['protein', `${m.p}g`],
          ['carbs', `${m.c}g`],
          ['fat', `${m.f}g`],
        ].map(([l, v]) => (
          <View key={l} style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: F.display, fontSize: 20, color: C.onAccent }}>{v}</Text>
            <Text style={{ fontFamily: F.bold, fontSize: 11, color: C.onAccent }}>{l}</Text>
          </View>
        ))}
      </View>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Minutes to make</Kicker>
        <TextInput value={minutes} onChangeText={setMinutes} keyboardType="number-pad" style={[s.input, { width: 100 }]} />
      </View>

      <View style={{ gap: 8 }}>
        <Kicker style={{ color: C.ink }}>Steps (one per line, optional)</Kicker>
        <TextInput value={steps} onChangeText={setSteps} multiline placeholder={'Cook the rice.\nBrown the chicken…'} placeholderTextColor={C.mute} style={[s.input, { minHeight: 110, textAlignVertical: 'top' }]} />
      </View>

      <Button label="Save recipe" onPress={save} kind={canSave ? 'primary' : 'ghost'} />
      <Small style={{ textAlign: 'center' }}>Saved recipes go in My meals as loved, so they show up in your next weeks.</Small>
    </ScrollView>
  );
}
