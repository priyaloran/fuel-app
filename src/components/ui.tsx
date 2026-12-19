import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Glyph, type GlyphName } from '@/components/glyph';
import { foodPic } from '@/data/food';
import { C, F, R } from '@/theme';

export { Glyph, type GlyphName };

export const tap = () => Haptics.selectionAsync().catch(() => {});
const native = Platform.OS !== 'web';

export function Screen({ children, gap = 16 }: { children: ReactNode; gap?: number }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 150, gap }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

type TProps = { children: ReactNode; style?: TextStyle | TextStyle[]; numberOfLines?: number };
const make = (base: TextStyle) =>
  function T({ children, style, numberOfLines }: TProps) {
    return (
      <Text numberOfLines={numberOfLines} style={[base, style as TextStyle]}>
        {children}
      </Text>
    );
  };

export const Kicker = make({ color: C.mute, fontFamily: F.heavy, fontSize: 11, letterSpacing: 1.2, textTransform: 'uppercase' });
export const Title = make({ color: C.ink, fontFamily: F.display, fontSize: 30, letterSpacing: -0.5, textTransform: 'uppercase' });
export const H2 = make({ color: C.ink, fontFamily: F.bold, fontSize: 17 });
export const Body = make({ color: C.ink, fontFamily: F.body, fontSize: 15, lineHeight: 21 });
export const Small = make({ color: C.mute, fontFamily: F.body, fontSize: 13, lineHeight: 18 });
export const Num = make({ color: C.ink, fontFamily: F.display, fontVariant: ['tabular-nums'] });

/** Giant, extra-wide headline (the FUEL wordmark style). */
export function Display({ children, size = 96, color = C.accent }: { children: ReactNode; size?: number; color?: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text
        allowFontScaling={false}
        style={{ color, fontFamily: F.display, fontSize: size, lineHeight: size * 1.02, letterSpacing: -2, transform: [{ scaleX: 1.22 }] }}>
        {children}
      </Text>
    </View>
  );
}

export const Logo = ({ size = 34 }: { size?: number }) => (
  <Text style={{ color: C.accent, fontFamily: F.logo, fontSize: size, letterSpacing: -0.5 }}>FUEL.</Text>
);

export function Pill({ label, onPress, dark }: { label: string; onPress?: () => void; dark?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={[s.pill, dark && { backgroundColor: C.raised }]}>
      <Text style={[s.pillText, dark && { color: C.ink }]}>{label}</Text>
    </Pressable>
  );
}

/** Top row on every tab: serif logo on the left, a lilac pill on the right. */
export function TopBar({ pill, onPill }: { pill?: string; onPill?: () => void }) {
  return (
    <View style={[s.row, { justifyContent: 'space-between' }]}>
      <Logo />
      {pill ? <Pill label={pill} onPress={onPill} /> : null}
    </View>
  );
}

export function Header({ kicker, title }: { kicker: string; title: string }) {
  return (
    <View style={{ gap: 6, marginTop: 6 }}>
      <Kicker>{kicker}</Kicker>
      <Title style={{ fontSize: 40, lineHeight: 42 }}>{title}</Title>
    </View>
  );
}

export const Card = ({ children, style, lilac }: { children: ReactNode; style?: ViewStyle | ViewStyle[]; lilac?: boolean }) => (
  <View style={[s.card, lilac && { backgroundColor: C.accent }, style as ViewStyle]}>{children}</View>
);

export function Bar({ value, goal, color, height = 8, track = C.raised }: { value: number; goal: number; color: string; height?: number; track?: string }) {
  const pct = Math.max(0, Math.min(1, goal ? value / goal : 0));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height, borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}

export function MacroBar({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  return (
    <View style={{ gap: 6 }}>
      <View style={s.row}>
        <Kicker style={{ flex: 1, color: C.ink }}>{label}</Kicker>
        <Small style={{ fontVariant: ['tabular-nums'], fontSize: 12 }}>
          {value} / {goal} g
        </Small>
      </View>
      <Bar value={value} goal={goal} color={color} />
    </View>
  );
}

export function Ring({ value, goal, size = 140 }: { value: number; goal: number; size?: number }) {
  const stroke = 13;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, goal ? value / goal : 0));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.raised} strokeWidth={stroke} fill="none" />
        {pct > 0 ? <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={C.accent}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ * pct} ${circ}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        /> : null}
      </Svg>
      <Num style={{ fontSize: 30 }}>{value.toLocaleString()}</Num>
      <Small style={{ fontSize: 11 }}>of {goal.toLocaleString()} kcal</Small>
    </View>
  );
}

export function Check({ on, onPress, size = 30, label }: { on: boolean; onPress?: () => void; size?: number; label?: string }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: on ? C.accent : 'transparent',
        borderWidth: on ? 0 : 2,
        borderColor: 'rgba(255,255,255,0.22)',
      }}>
      {on ? <Glyph name="check" size={size * 0.6} color={C.onAccent} stroke={2.6} /> : null}
    </Pressable>
  );
}

export function Chip({ label, on, onPress, small }: { label: string; on?: boolean; onPress?: () => void; small?: boolean }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={[s.chip, small && { paddingVertical: 7, paddingHorizontal: 12 }, on && { backgroundColor: C.accent }]}>
      <Text style={[s.chipText, small && { fontSize: 13 }, on && { color: C.onAccent }]}>{label}</Text>
    </Pressable>
  );
}

export function Button({ label, onPress, kind = 'primary', glyph }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'dark'; glyph?: GlyphName }) {
  const fg = kind === 'primary' ? C.onAccent : kind === 'dark' ? C.accent : C.ink;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        s.button,
        kind === 'ghost' && { backgroundColor: C.raised },
        kind === 'dark' && { backgroundColor: C.onAccent, alignSelf: 'flex-start' },
        pressed && { opacity: 0.8 },
      ]}>
      {glyph ? <Glyph name={glyph} size={18} color={fg} stroke={2.4} /> : null}
      <Text style={[s.buttonText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** A cute 3D food picture that floats gently and bounces and wiggles when tapped. */
export function Food3D({ id, size = 54, bob = true }: { id: string; size?: number; bob?: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;
  const spin = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!bob) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600 + (id.length % 5) * 180, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
        Animated.timing(float, { toValue: 0, duration: 1600 + (id.length % 5) * 180, easing: Easing.inOut(Easing.sin), useNativeDriver: native }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob, float, id]);

  const poke = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    scale.setValue(0.8);
    spin.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: native }),
      Animated.timing(spin, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: native }),
    ]).start();
  };

  const rotate = spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: ['0deg', '-14deg', '10deg', '-5deg', '0deg'] });
  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [2, -3] });

  return (
    <Pressable onPress={poke} hitSlop={6} accessibilityRole="imagebutton" accessibilityLabel="Food picture">
      <Animated.View style={{ transform: [{ translateY }, { scale }, { rotate }] }}>
        <Image source={foodPic(id)} style={{ width: size, height: size }} contentFit="contain" />
      </Animated.View>
    </Pressable>
  );
}

export function Stepper({ value, onMinus, onPlus }: { value: string; onMinus: () => void; onPlus: () => void }) {
  return (
    <View style={[s.row, { gap: 6 }]}>
      <Pressable onPress={() => (tap(), onMinus())} style={s.round} accessibilityLabel="Earlier">
        <Glyph name="minus" size={16} color={C.ink} />
      </Pressable>
      <Text style={{ color: C.ink, fontFamily: F.bold, fontSize: 15, minWidth: 74, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{value}</Text>
      <Pressable onPress={() => (tap(), onPlus())} style={s.round} accessibilityLabel="Later">
        <Glyph name="plus" size={16} color={C.ink} />
      </Pressable>
    </View>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  card: { backgroundColor: C.surface, borderRadius: R.card, padding: 18, gap: 14 },
  pill: { backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 8, paddingHorizontal: 14 },
  pillText: { color: C.onAccent, fontFamily: F.heavy, fontSize: 13 },
  chip: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: R.pill, backgroundColor: C.raised },
  chipText: { color: C.ink, fontSize: 14, fontFamily: F.semi },
  button: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.accent, borderRadius: R.pill, paddingVertical: 14, paddingHorizontal: 22 },
  buttonText: { fontSize: 14, fontFamily: F.heavy, letterSpacing: 1, textTransform: 'uppercase' },
  round: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.raised, alignItems: 'center', justifyContent: 'center' },
  input: { backgroundColor: C.raised, color: C.ink, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12, fontFamily: F.semi, fontSize: 16 },
});

export const fmtTime = (h: number, m: number) => `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;

/** Two or three options in one pill, like This week / Next week. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: C.surface, borderRadius: R.pill, padding: 4 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => (tap(), onChange(o.value))}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: R.pill, backgroundColor: on ? C.accent : 'transparent' }}>
            <Text style={{ color: on ? C.onAccent : C.ink, fontFamily: F.bold, fontSize: 13 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
