import { View } from 'react-native';

import { Bar, Body, Button, Card, Check, H2, Header, Icon, Num, Screen, Small, s } from '@/components/ui';
import { AISLE_ICON, GROCERY } from '@/data/plan';
import { useStore } from '@/lib/store';
import { C } from '@/theme';

const AISLES = [...new Set(GROCERY.map((g) => g.aisle))];

export default function Grocery() {
  const { state, update } = useStore();
  const toBuy = GROCERY.filter((g) => !g.staple);
  const got = toBuy.filter((g) => state.grocery[g.id]).length;
  const pct = Math.round((got / toBuy.length) * 100);

  const toggle = (id: string) => update((st) => ({ ...st, grocery: { ...st.grocery, [id]: !st.grocery[id] } }));

  return (
    <Screen>
      <Header kicker={`This week · ${toBuy.length} items`} title="Grocery list" />

      <Card style={{ gap: 10 }}>
        <View style={s.row}>
          <Body style={{ flex: 1, fontWeight: '700' }}>
            {got} of {toBuy.length} in the cart
          </Body>
          <Num style={{ fontSize: 26, color: C.accent }}>{pct}%</Num>
        </View>
        <Bar value={got} goal={toBuy.length} color={C.accent} />
      </Card>

      {AISLES.map((aisle) => {
        const items = GROCERY.filter((g) => g.aisle === aisle);
        const done = items.filter((g) => state.grocery[g.id]).length;
        return (
          <Card key={aisle} style={{ gap: 0, paddingBottom: 8 }}>
            <View style={[s.row, { paddingBottom: 10 }]}>
              <Icon name={AISLE_ICON[aisle] ?? 'circle'} size={20} color={C.accent} />
              <H2 style={{ flex: 1, fontSize: 16 }}>{aisle === 'Staples' ? 'Staples to check at home' : aisle}</H2>
              <Small>
                {done}/{items.length}
              </Small>
            </View>
            {items.map((g) => {
              const on = !!state.grocery[g.id];
              return (
                <View key={g.id} style={[s.row, { paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line }]}>
                  <Check on={on} square size={24} onPress={() => toggle(g.id)} />
                  <Body style={{ flex: 1, color: on ? C.mute : C.ink, textDecorationLine: on ? 'line-through' : 'none' }}>{g.name}</Body>
                  {g.staple ? null : <Small>{g.amount}</Small>}
                </View>
              );
            })}
          </Card>
        );
      })}

      <Button label="Start a new week" icon="arrow.counterclockwise" kind="ghost" onPress={() => update((st) => ({ ...st, grocery: {} }))} />
    </Screen>
  );
}
