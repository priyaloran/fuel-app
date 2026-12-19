import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Bar, Body, Button, Card, Glyph, Header, Kicker, Num, Screen, Segmented, Small, TopBar, s, tap } from '@/components/ui';
import { AISLES, AISLE_PIC, ING_PIC, groceryFor, type Aisle, type GroceryItem } from '@/data/grocery';
import { dateKey, thisWeek, useStore, weekPlan } from '@/lib/store';
import { nextMonday } from '@/lib/taste';
import { C, F, R } from '@/theme';

export default function Grocery() {
  const { state, update } = useStore();
  // From Friday on, next week's shop is usually the one that matters.
  const [which, setWhich] = useState<'this' | 'next'>(new Date().getDay() >= 5 || new Date().getDay() === 0 ? 'next' : 'this');
  const [aisle, setAisle] = useState<Aisle | 'All'>('All');
  const monday = which === 'this' ? thisWeek()[0] : nextMonday();
  const wk = dateKey(monday);
  const all = groceryFor(weekPlan(state, monday));
  const toBuy = all.filter((g) => !g.staple);
  const staples = all.filter((g) => g.staple);
  const inCart = (g: GroceryItem) => !!state.grocery[`${wk}:${g.key}`];
  const got = toBuy.filter(inCart).length;
  const toggle = (g: GroceryItem) => update((st) => ({ ...st, grocery: { ...st.grocery, [`${wk}:${g.key}`]: !st.grocery[`${wk}:${g.key}`] } }));
  const shown = AISLES.filter((a) => a !== 'Staples' && (aisle === 'All' || aisle === a) && toBuy.some((g) => g.aisle === a));
  const range = `${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} week`;

  return (
    <Screen>
      <TopBar pill={range} />
      <Header kicker={`${toBuy.length} things to buy · ${staples.length} to check at home`} title="Grocery" />

      <Segmented
        value={which}
        onChange={setWhich}
        options={[
          { value: 'this', label: 'This week' },
          { value: 'next', label: 'Next week' },
        ]}
      />

      <Card lilac style={{ gap: 10 }}>
        <View style={s.row}>
          <Body style={{ flex: 1, fontFamily: F.bold, color: C.onAccent }}>
            {got === toBuy.length ? 'All done. Nice shop!' : `${got} of ${toBuy.length} in the cart`}
          </Body>
          <Num style={{ fontSize: 28, color: C.onAccent }}>{Math.round((got / Math.max(1, toBuy.length)) * 100)}%</Num>
        </View>
        <Bar value={got} goal={toBuy.length} color={C.onAccent} track="rgba(26,19,32,0.18)" />
      </Card>

      {/* Aisle filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {(['All', ...AISLES.filter((a) => a !== 'Staples' && toBuy.some((g) => g.aisle === a))] as (Aisle | 'All')[]).map((a) => {
          const on = aisle === a;
          const items = toBuy.filter((g) => a === 'All' || g.aisle === a);
          return (
            <Pressable
              key={a}
              onPress={() => (tap(), setAisle(a))}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 12, borderRadius: R.pill, backgroundColor: on ? C.accent : C.surface }}>
              {a !== 'All' ? <Image source={ING_PIC[AISLE_PIC[a]]} style={{ width: 20, height: 20 }} /> : null}
              <Text style={{ color: on ? C.onAccent : C.ink, fontFamily: F.bold, fontSize: 13 }}>{a}</Text>
              <Text style={{ color: on ? C.onAccent : C.mute, fontFamily: F.semi, fontSize: 12 }}>
                {items.filter(inCart).length}/{items.length}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {shown.map((a) => (
        <View key={a} style={{ gap: 10 }}>
          <Kicker style={{ color: C.accent, fontSize: 12 }}>{a}</Kicker>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {toBuy
              .filter((g) => g.aisle === a)
              .map((g) => (
                <Tile key={g.key} item={g} on={inCart(g)} onPress={() => toggle(g)} />
              ))}
          </View>
        </View>
      ))}

      {aisle === 'All' && staples.length ? (
        <Card style={{ gap: 12 }}>
          <Kicker style={{ color: C.ink }}>Staples to check at home</Kicker>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {staples.map((g) => {
              const on = inCart(g);
              return (
                <Pressable
                  key={g.key}
                  onPress={() => (tap(), toggle(g))}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingLeft: 6, paddingRight: 12, borderRadius: R.pill, backgroundColor: on ? C.accent : C.raised }}>
                  <Image source={ING_PIC[g.pic]} style={{ width: 22, height: 22 }} />
                  <Text style={{ color: on ? C.onAccent : C.ink, fontFamily: F.semi, fontSize: 13 }}>{g.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>
      ) : null}

      <Button label="Clear this list" kind="ghost" onPress={() => update((st) => ({ ...st, grocery: Object.fromEntries(Object.entries(st.grocery).filter(([k]) => !k.startsWith(`${wk}:`))) }))} />
      <Small style={{ textAlign: 'center' }}>Built from the meals in your plan. Change the plan and this list updates.</Small>
    </Screen>
  );
}

function Tile({ item, on, onPress }: { item: GroceryItem; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={() => (tap(), onPress())}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={item.name}
      style={({ pressed }) => ({
        width: '31%',
        minHeight: 128,
        borderRadius: 22,
        padding: 10,
        gap: 4,
        backgroundColor: on ? C.accent : C.surface,
        transform: [{ scale: pressed ? 0.96 : 1 }],
      })}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Image source={ING_PIC[item.pic]} style={{ width: 40, height: 40, opacity: on ? 0.55 : 1 }} />
        <View style={{ width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.onAccent : 'transparent', borderWidth: on ? 0 : 1.5, borderColor: 'rgba(255,255,255,0.25)' }}>
          {on ? <Glyph name="check" size={12} color={C.accent} stroke={3} /> : null}
        </View>
      </View>
      <Text numberOfLines={2} style={{ color: on ? C.onAccent : C.ink, fontFamily: F.bold, fontSize: 13, lineHeight: 16, textDecorationLine: on ? 'line-through' : 'none' }}>
        {item.name}
      </Text>
      <Text style={{ color: on ? C.onAccent : C.mute, fontFamily: F.semi, fontSize: 12 }}>{item.amount}</Text>
    </Pressable>
  );
}
