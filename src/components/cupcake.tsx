import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/**
 * A little birthday cupcake with a candle. The flame flickers when `lit`.
 * Used for streaks and cheat days.
 */
export function Cupcake({ size = 96, lit = true, dim = false }: { size?: number; lit?: boolean; dim?: boolean }) {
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
        {/* candle */}
        <Rect x="45" y="16" width="10" height="28" rx="3" fill="#FFFFFF" />
        <Path d="M45 22 L55 18 M45 30 L55 26 M45 38 L55 34" stroke="#E5A8F4" strokeWidth="3" strokeLinecap="round" />
        <Path d="M50 16 L50 11" stroke="#3A2A40" strokeWidth="1.6" strokeLinecap="round" />
        {/* frosting */}
        <G>
          <Ellipse cx="50" cy="70" rx="40" ry="13" fill="#F3C9FA" />
          <Ellipse cx="50" cy="60" rx="33" ry="13" fill="#F8DBFC" />
          <Ellipse cx="50" cy="50" rx="23" ry="11" fill="#FFF0FF" />
          <Circle cx="50" cy="42" r="7" fill="#FFF0FF" />
        </G>
        {/* sprinkles */}
        <Path d="M30 62 l4 -2 M62 56 l4 2 M42 54 l3 -3 M70 66 l3 -3 M24 70 l3 2 M56 66 l4 0 M38 68 l2 3" stroke="#A493FF" strokeWidth="2.6" strokeLinecap="round" />
        <Path d="M48 60 l3 2 M66 60 l-2 3 M33 58 l3 1" stroke="#FFB35C" strokeWidth="2.6" strokeLinecap="round" />
        {/* wrapper */}
        <Path d="M14 76 L86 76 L77 116 Q76 118 74 118 L26 118 Q24 118 23 116 Z" fill="#E5A8F4" />
        <Path d="M27 76 L31 118 M41 76 L43 118 M59 76 L57 118 M73 76 L69 118" stroke="#C77DE0" strokeWidth="3" />
        {/* face */}
        <Circle cx="40" cy="94" r="3.2" fill="#1A1320" />
        <Circle cx="60" cy="94" r="3.2" fill="#1A1320" />
        <Path d="M45 100 Q50 105 55 100" stroke="#1A1320" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <Ellipse cx="34" cy="100" rx="4" ry="2.4" fill="#FF8FB8" opacity="0.8" />
        <Ellipse cx="66" cy="100" rx="4" ry="2.4" fill="#FF8FB8" opacity="0.8" />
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
