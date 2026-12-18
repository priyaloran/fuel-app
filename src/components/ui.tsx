import * as Haptics from 'expo-haptics';
import { SymbolView, type SFSymbol } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { C, R } from '@/theme';

export const tap = () => Haptics.selectionAsync().catch(() => {});

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 140, gap: 18 }}
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

type TProps = { children: ReactNode; style?: TextStyle | TextStyle[]; numberOfLines?: number };
export const Title = ({ children, style }: TProps) => <Text style={[s.title, style as TextStyle]}>{children}</Text>;
export const H2 = ({ children, style }: TProps) => <Text style={[s.h2, style as TextStyle]}>{children}</Text>;
export const Body = ({ children, style, numberOfLines }: TProps) => (
  <Text numberOfLines={numberOfLines} style={[s.body, style as TextStyle]}>
    {children}
  </Text>
);
export const Small = ({ children, style }: TProps) => <Text style={[s.small, style as TextStyle]}>{children}</Text>;
export const Num = ({ children, style }: TProps) => <Text style={[s.num, style as TextStyle]}>{children}</Text>;

export function Icon({ name, size = 22, color = C.ink }: { name: string; size?: number; color?: string }) {
  const fallback = (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.42, height: size * 0.42, borderRadius: size, borderWidth: 2, borderColor: color }} />
    </View>
  );
  if (Platform.OS === 'web') return fallback;
  return <SymbolView name={name as SFSymbol} size={size} tintColor={color} fallback={fallback} />;
}

export function Header({ kicker, title, icon, onIcon }: { kicker: string; title: string; icon?: string; onIcon?: () => void }) {
  return (
    <View style={s.row}>
      <View style={{ flex: 1, gap: 4 }}>
        <Small>{kicker}</Small>
        <Title>{title}</Title>
      </View>
      {icon ? (
        <Pressable onPress={onIcon} style={s.iconBtn} accessibilityRole="button">
          <Icon name={icon} />
        </Pressable>
      ) : null}
    </View>
  );
}

export const Card = ({ children, style }: { children: ReactNode; style?: ViewStyle | ViewStyle[] }) => (
  <View style={[s.card, style as ViewStyle]}>{children}</View>
);

export function Bar({ value, goal, color, height = 8 }: { value: number; goal: number; color: string; height?: number }) {
  const pct = Math.max(0, Math.min(1, goal ? value / goal : 0));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: C.raised, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={s.row}>
        <Body style={{ flex: 1, fontSize: 13, fontWeight: '600' }}>{label}</Body>
        <Small style={{ fontVariant: ['tabular-nums'] }}>
          {value} / {goal} g
        </Small>
      </View>
      <Bar value={value} goal={goal} color={color} />
    </View>
  );
}

export function Ring({ value, goal, size = 140 }: { value: number; goal: number; size?: number }) {
  const stroke = 12;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, goal ? value / goal : 0));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.raised} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={C.accent}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ * pct} ${circ}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Num style={{ fontSize: 40 }}>{value.toLocaleString()}</Num>
      <Small style={{ fontSize: 12 }}>of {goal.toLocaleString()} kcal</Small>
    </View>
  );
}

export function Check({ on, onPress, size = 30, square }: { on: boolean; onPress?: () => void; size?: number; square?: boolean }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      style={{
        width: size,
        height: size,
        borderRadius: square ? 8 : size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: on ? C.accent : 'transparent',
        borderWidth: on ? 0 : 2,
        borderColor: 'rgba(255,255,255,0.2)',
      }}>
      {on ? <Icon name="checkmark" size={size * 0.5} color={C.onAccent} /> : null}
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={[s.chip, on && { backgroundColor: C.accent }]}>
      <Text style={[s.chipText, on && { color: C.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

export function Button({ label, icon, onPress, kind = 'primary' }: { label: string; icon?: string; onPress: () => void; kind?: 'primary' | 'ghost' }) {
  const primary = kind === 'primary';
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [s.button, !primary && { backgroundColor: C.raised }, pressed && { opacity: 0.8 }]}>
      {icon ? <Icon name={icon} size={18} color={primary ? C.onAccent : C.ink} /> : null}
      <Text style={[s.buttonText, !primary && { color: C.ink }]}>{label}</Text>
    </Pressable>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { color: C.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.6 },
  h2: { color: C.ink, fontSize: 18, fontWeight: '700' },
  body: { color: C.ink, fontSize: 15, lineHeight: 21 },
  small: { color: C.mute, fontSize: 13, lineHeight: 18 },
  num: { color: C.ink, fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  card: { backgroundColor: C.surface, borderRadius: R.card, padding: 18, gap: 14 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: C.raised },
  chipText: { color: C.ink, fontSize: 14, fontWeight: '600' },
  button: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 14, paddingHorizontal: 20 },
  buttonText: { color: C.onAccent, fontSize: 16, fontWeight: '700' },
});
