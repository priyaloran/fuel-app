import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/** Each milestone gets its own cupcake: frosting, wrapper, topper and face. */
export type Topper = 'candle' | 'cherry' | 'heart' | 'star' | 'strawberry' | 'crown' | 'flower' | 'bow' | 'sparkle' | 'rainbow' | 'trophy';
export type Look = { frost: [string, string, string]; wrap: string; stripe: string; topper: Topper; face: 'smile' | 'wink' | 'grin' | 'cool' | 'love'; sprinkles: [string, string] };

export const LOOKS: Look[] = [
  { frost: ['#F3C9FA', '#F8DBFC', '#FFF0FF'], wrap: '#E5A8F4', stripe: '#C77DE0', topper: 'candle', face: 'smile', sprinkles: ['#A493FF', '#FFB35C'] },
  { frost: ['#FFFFFF', '#FFF6F0', '#FFFFFF'], wrap: '#FF9DB8', stripe: '#E9789A', topper: 'cherry', face: 'grin', sprinkles: ['#FF5C7A', '#7AD7F0'] },
  { frost: ['#FFC2D6', '#FFD6E3', '#FFE8EF'], wrap: '#C9B6FF', stripe: '#A493FF', topper: 'heart', face: 'love', sprinkles: ['#FFFFFF', '#FF5C7A'] },
  { frost: ['#BDE8FF', '#D3F0FF', '#EAF8FF'], wrap: '#7FB8FF', stripe: '#5C97E6', topper: 'star', face: 'wink', sprinkles: ['#FFD84D', '#FFFFFF'] },
  { frost: ['#FFE3A3', '#FFEDC2', '#FFF7E0'], wrap: '#FFB35C', stripe: '#E8963C', topper: 'strawberry', face: 'smile', sprinkles: ['#FF5C7A', '#7FD88F'] },
  { frost: ['#C8F2D2', '#DCF7E2', '#EFFCF2'], wrap: '#7FD88F', stripe: '#5DBA6F', topper: 'flower', face: 'grin', sprinkles: ['#FFB35C', '#E5A8F4'] },
  { frost: ['#8A5A44', '#9E6C55', '#B47F66'], wrap: '#F3C9FA', stripe: '#E5A8F4', topper: 'bow', face: 'love', sprinkles: ['#FFFFFF', '#FF9DB8'] },
  { frost: ['#E8E0FF', '#F1ECFF', '#FAF8FF'], wrap: '#A493FF', stripe: '#8270E8', topper: 'sparkle', face: 'cool', sprinkles: ['#FFD84D', '#7AD7F0'] },
  { frost: ['#FFFFFF', '#FFF3FA', '#FFFFFF'], wrap: '#7AD7F0', stripe: '#4FBBD8', topper: 'rainbow', face: 'grin', sprinkles: ['#FF5C7A', '#FFD84D'] },
  { frost: ['#FFD84D', '#FFE47F', '#FFF0B3'], wrap: '#2B2B2B', stripe: '#444444', topper: 'crown', face: 'cool', sprinkles: ['#E5A8F4', '#FFFFFF'] },
  { frost: ['#F3C9FA', '#FFD84D', '#FFFFFF'], wrap: '#C77DE0', stripe: '#A45CC0', topper: 'trophy', face: 'love', sprinkles: ['#FFD84D', '#7AD7F0'] },
];

function TopperArt({ t }: { t: Topper }) {
  switch (t) {
    case 'cherry':
      return (
        <G>
          <Path d="M52 34 Q56 22 64 18" stroke="#5B8C3A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <Circle cx="50" cy="35" r="8" fill="#E8304E" />
          <Circle cx="47" cy="32" r="2.2" fill="#FFFFFF" opacity="0.8" />
        </G>
      );
    case 'heart':
      return <Path d="M50 44 C38 34 40 22 48 24 Q50 25 50 28 Q50 25 52 24 C60 22 62 34 50 44 Z" fill="#FF5C7A" />;
    case 'star':
      return <Path d="M50 16 L54.5 27 L66 27.5 L57 34.5 L60 46 L50 39.5 L40 46 L43 34.5 L34 27.5 L45.5 27 Z" fill="#FFD84D" stroke="#F0B400" strokeWidth="1.5" />;
    case 'strawberry':
      return (
        <G>
          <Path d="M50 46 C40 40 40 28 50 27 C60 28 60 40 50 46 Z" fill="#FF4D6A" />
          <Path d="M44 27 L50 22 L56 27 L50 29 Z" fill="#5DBA6F" />
          <Circle cx="47" cy="33" r="1" fill="#FFE47F" />
          <Circle cx="53" cy="35" r="1" fill="#FFE47F" />
          <Circle cx="50" cy="39" r="1" fill="#FFE47F" />
        </G>
      );
    case 'flower':
      return (
        <G>
          {[0, 72, 144, 216, 288].map((a) => (
            <Circle key={a} cx={50 + 7 * Math.cos((a * Math.PI) / 180)} cy={32 + 7 * Math.sin((a * Math.PI) / 180)} r="5.5" fill="#FFFFFF" />
          ))}
          <Circle cx="50" cy="32" r="4.5" fill="#FFB35C" />
        </G>
      );
    case 'bow':
      return (
        <G>
          <Path d="M50 34 L36 26 L36 42 Z" fill="#FF9DB8" />
          <Path d="M50 34 L64 26 L64 42 Z" fill="#FF9DB8" />
          <Circle cx="50" cy="34" r="4" fill="#E9789A" />
        </G>
      );
    case 'sparkle':
      return (
        <G>
          <Path d="M50 14 Q52 28 64 30 Q52 32 50 46 Q48 32 36 30 Q48 28 50 14 Z" fill="#FFD84D" />
          <Path d="M66 18 Q67 22 71 23 Q67 24 66 28 Q65 24 61 23 Q65 22 66 18 Z" fill="#7AD7F0" />
        </G>
      );
    case 'rainbow':
      return (
        <G>
          <Path d="M32 42 A18 18 0 0 1 68 42" stroke="#FF5C7A" strokeWidth="4" fill="none" />
          <Path d="M36 42 A14 14 0 0 1 64 42" stroke="#FFD84D" strokeWidth="4" fill="none" />
          <Path d="M40 42 A10 10 0 0 1 60 42" stroke="#7FD88F" strokeWidth="4" fill="none" />
          <Path d="M44 42 A6 6 0 0 1 56 42" stroke="#7FB8FF" strokeWidth="4" fill="none" />
        </G>
      );
    case 'crown':
      return <Path d="M36 42 L36 26 L43 33 L50 20 L57 33 L64 26 L64 42 Z" fill="#FFD84D" stroke="#F0B400" strokeWidth="1.5" />;
    case 'trophy':
      return (
        <G>
          <Path d="M40 20 L60 20 L58 34 Q50 40 42 34 Z" fill="#FFD84D" stroke="#F0B400" strokeWidth="1.5" />
          <Path d="M40 23 Q32 24 36 31 M60 23 Q68 24 64 31" stroke="#F0B400" strokeWidth="2" fill="none" />
          <Rect x="47" y="37" width="6" height="5" fill="#F0B400" />
        </G>
      );
    default:
      return null;
  }
}

function Face({ f }: { f: Look['face'] }) {
  const ink = '#1A1320';
  const eyes =
    f === 'wink' ? (
      <G>
        <Circle cx="40" cy="94" r="3.2" fill={ink} />
        <Path d="M56 94 Q60 91 64 94" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </G>
    ) : f === 'cool' ? (
      <Path d="M33 91 L47 91 L46 97 Q40 99 35 97 Z M53 91 L67 91 L65 97 Q60 99 54 97 Z M47 92 L53 92" fill={ink} stroke={ink} strokeWidth="1.6" />
    ) : f === 'love' ? (
      <G>
        <Path d="M40 98 C35 94 36 89 40 91 C44 89 45 94 40 98 Z" fill="#FF5C7A" />
        <Path d="M60 98 C55 94 56 89 60 91 C64 89 65 94 60 98 Z" fill="#FF5C7A" />
      </G>
    ) : f === 'grin' ? (
      <G>
        <Path d="M36 95 Q40 90 44 95" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <Path d="M56 95 Q60 90 64 95" stroke={ink} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </G>
    ) : (
      <G>
        <Circle cx="40" cy="94" r="3.2" fill={ink} />
        <Circle cx="60" cy="94" r="3.2" fill={ink} />
      </G>
    );
  const mouth = f === 'grin' ? <Path d="M44 100 Q50 108 56 100 Z" fill={ink} /> : <Path d="M45 100 Q50 105 55 100" stroke={ink} strokeWidth="2.6" fill="none" strokeLinecap="round" />;
  return (
    <G>
      {eyes}
      {mouth}
      <Ellipse cx="34" cy="101" rx="4" ry="2.4" fill="#FF8FB8" opacity="0.8" />
      <Ellipse cx="66" cy="101" rx="4" ry="2.4" fill="#FF8FB8" opacity="0.8" />
    </G>
  );
}

/**
 * A little birthday cupcake with a candle. The flame flickers when `lit`.
 * Used for streaks and cheat days.
 */
export function Cupcake({ size = 96, lit = true, dim = false, look = 0 }: { size?: number; lit?: boolean; dim?: boolean; look?: number }) {
  const L = LOOKS[Math.max(0, Math.min(LOOKS.length - 1, look))];
  const candle = L.topper === 'candle';
  lit = lit && candle;
  const flick = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!lit) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flick, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(flick, { toValue: 0, duration: 380, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [lit, flick]);

  const w = size;
  const h = size * 1.2;
  const flameW = size * 0.1;
  return (
    <View style={{ width: w, height: h, opacity: dim ? 0.35 : 1 }}>
      <Svg width={w} height={h} viewBox="0 0 100 120">
        {candle ? (
          <G>
            <Rect x="45" y="16" width="10" height="28" rx="3" fill="#FFFFFF" />
            <Path d="M45 22 L55 18 M45 30 L55 26 M45 38 L55 34" stroke="#E5A8F4" strokeWidth="3" strokeLinecap="round" />
            <Path d="M50 16 L50 11" stroke="#3A2A40" strokeWidth="1.6" strokeLinecap="round" />
          </G>
        ) : null}
        {/* frosting */}
        <Ellipse cx="50" cy="70" rx="40" ry="13" fill={L.frost[0]} />
        <Ellipse cx="50" cy="60" rx="33" ry="13" fill={L.frost[1]} />
        <Ellipse cx="50" cy="50" rx="23" ry="11" fill={L.frost[2]} />
        <Circle cx="50" cy="44" r="7" fill={L.frost[2]} />
        {/* sprinkles */}
        <Path d="M30 62 l4 -2 M62 56 l4 2 M42 54 l3 -3 M70 66 l3 -3 M24 70 l3 2 M56 66 l4 0 M38 68 l2 3" stroke={L.sprinkles[0]} strokeWidth="2.6" strokeLinecap="round" />
        <Path d="M48 60 l3 2 M66 60 l-2 3 M33 58 l3 1" stroke={L.sprinkles[1]} strokeWidth="2.6" strokeLinecap="round" />
        {candle ? null : <TopperArt t={L.topper} />}
        {/* wrapper */}
        <Path d="M14 76 L86 76 L77 116 Q76 118 74 118 L26 118 Q24 118 23 116 Z" fill={L.wrap} />
        <Path d="M27 76 L31 118 M41 76 L43 118 M59 76 L57 118 M73 76 L69 118" stroke={L.stripe} strokeWidth="3" />
        <Face f={L.face} />
      </Svg>
      {lit ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: w / 2 - flameW / 2,
            top: 0,
            width: flameW,
            height: flameW * 1.4,
            opacity: flick.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
            transform: [
              { scaleY: flick.interpolate({ inputRange: [0, 1], outputRange: [0.86, 1.12] }) },
              { rotate: flick.interpolate({ inputRange: [0, 1], outputRange: ['-6deg', '6deg'] }) },
            ],
          }}>
          <Svg width="100%" height="100%" viewBox="0 0 20 28">
            <Path d="M10 1 C15 9 18 14 18 19 A8 8 0 0 1 2 19 C2 14 6 9 10 1 Z" fill="#FFB35C" />
            <Path d="M10 10 C13 14 14 17 14 20 A4 4 0 0 1 6 20 C6 17 8 14 10 10 Z" fill="#FFF3B0" />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}
