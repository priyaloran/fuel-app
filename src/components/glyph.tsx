// Small line icons drawn with SVG, so they look the same on iPhone and in the web preview.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type GlyphName =
  | 'home' | 'today' | 'week' | 'cart' | 'user' | 'star' | 'starFill' | 'nope' | 'plus' | 'check'
  | 'chevron' | 'close' | 'camera' | 'bell' | 'clock' | 'minus' | 'trash';

export function Glyph({ name, size = 22, color = '#fff', stroke = 2 }: { name: GlyphName; size?: number; color?: string; stroke?: number }) {
  const p = { stroke: color, strokeWidth: stroke, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const star = 'M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.85L12 16.9l-5.25 2.75 1-5.85L3.5 9.7l5.9-.9z';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && <Path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" {...p} fill={color} />}
      {name === 'today' && (
        <>
          <Circle cx={12} cy={12} r={4} {...p} fill={color} />
          <Path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" {...p} />
        </>
      )}
      {name === 'week' && (
        <>
          <Rect x={3.5} y={5} width={17} height={15.5} rx={3} {...p} />
          <Path d="M3.5 10h17M8 3v4M16 3v4" {...p} />
        </>
      )}
      {name === 'cart' && <Path d="M3 4h2.5l2.2 11h10.6L20.5 7.5H6.3M9.5 20a1 1 0 1 0 0-.01M17 20a1 1 0 1 0 0-.01" {...p} />}
      {name === 'user' && (
        <>
          <Circle cx={12} cy={8} r={4} {...p} fill={color} />
          <Path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" {...p} />
        </>
      )}
      {name === 'star' && <Path d={star} {...p} />}
      {name === 'starFill' && <Path d={star} {...p} fill={color} />}
      {name === 'nope' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...p} />
          <Path d="M9 15.5c1.7-1.4 4.3-1.4 6 0M9.2 9.8h.01M14.8 9.8h.01" {...p} strokeWidth={stroke + 0.6} />
        </>
      )}
      {name === 'plus' && <Path d="M12 5v14M5 12h14" {...p} />}
      {name === 'minus' && <Path d="M5 12h14" {...p} />}
      {name === 'check' && <Path d="M5 12.5l4.5 4.5L19 7.5" {...p} />}
      {name === 'chevron' && <Path d="M9 5l7 7-7 7" {...p} />}
      {name === 'close' && <Path d="M6 6l12 12M18 6L6 18" {...p} />}
      {name === 'camera' && (
        <>
          <Path d="M4 8.5a2 2 0 0 1 2-2h2l1.5-2h5L16 6.5h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" {...p} />
          <Circle cx={12} cy={13} r={3.5} {...p} />
        </>
      )}
      {name === 'bell' && <Path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" {...p} />}
      {name === 'clock' && (
        <>
          <Circle cx={12} cy={12} r={8.5} {...p} />
          <Path d="M12 7.5V12l3 2" {...p} />
        </>
      )}
      {name === 'trash' && <Path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" {...p} />}
    </Svg>
  );
}
