import { View } from 'react-native';

import { Bar, Body, Button, Card, Check, Header, Kicker, Num, Screen, Small, TopBar, s } from '@/components/ui';
import { GROCERY } from '@/data/plan';
import { useStore } from '@/lib/store';
import { C, F } from '@/theme';

const AISLES = [...new Set(GROCERY.map((g) => g.aisle))];

export default function Grocery() {
  const { state, update } = useStore();
  const toBuy = GROCERY.filter((g) => !g.staple);
  const got = toBuy.filter((g) => state.grocery[g.id]).length;
  const pct = Math.round((got / toBuy.length) * 100);

  const toggle = (id: string) => update((st) => ({ ...st, grocery: { ...st.grocery, [id]: !st.grocery[id] } }));

  return (
    <Screen>
      <TopBar pill={`${toBuy.length} items`} />
      <Header kicker="Everything for this week’s meals" title="Grocery" />

      <Card lilac style={{ gap: 10 }}>
        <View style={s.row}>
          <Body style={{ flex: 1, fontFamily: F.bold, color: C.onAccent }}>
            {got} of {toBuy.length} in the cart
          </Body>
          <Num style={{ fontSize: 28, color: C.onAccent }}>{pct}%</Num>
        </View>
        <Bar value={got} goal={toBuy.length} color={C.onAccent} track="rgba(26,19,32,0.18)" />
      </Card>

      {AISLES.map((aisle) => {
        const items = GROCERY.filter((g) => g.aisle === aisle);
        const done = items.filter((g) => state.grocery[g.id]).length;
        return (
          <Card key={aisle} style={{ gap: 0, paddingBottom: 8 }}>
            <View style={[s.row, { paddingBottom: 10 }]}>
              <Kicker style={{ flex: 1, color: C.accent, fontSize: 12 }}>{aisle === 'Staples' ? 'Staples to check at home' : aisle}</Kicker>
              <Small>
                {done}/{items.length}
              </Small>
            </View>
            {items.map((g) => {
              const on = !!state.grocery[g.id];
              return (
                <View key={g.id} style={[s.row, { paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line }]}>
                  <Check on={on} size={24} label={g.name} onPress={() => toggle(g.id)} />
                  <Body style={{ flex: 1, color: on ? C.mute : C.ink, textDecorationLine: on ? 'line-through' : 'none' }}>{g.name}</Body>
                  {g.staple ? null : <Small>{g.amount}</Small>}
                </View>
              );
            })}
          </Card>
        );
      })}

      <Button label="Start a new week"  kind="ghost" onPress={() => update((st) => ({ ...st, grocery: {} }))} />
    </Screen>
  );
}
