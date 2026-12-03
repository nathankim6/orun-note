import Svg, { G, Path, Rect } from 'react-native-svg';
import { ios } from '@/theme';

export type TabIconName = 'library' | 'homework' | 'settings' | 'admin';

// Open paths retain their counters when tinted and at smaller tab-bar sizes.
const symbols: Record<TabIconName, { shape: string; detail: string }> = {
  library: {
    shape: 'M3 5.8c3.5-1.2 6.3-.9 9 1 2.7-1.9 5.5-2.2 9-1v13c-3.5-1.1-6.4-.8-9 1.1-2.6-1.9-5.5-2.2-9-1.1z',
    detail: 'M12 7v12.5',
  },
  homework: {
    shape: 'M9 4.4H6.8A1.8 1.8 0 0 0 5 6.2v12.7a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8V6.2a1.8 1.8 0 0 0-1.8-1.8H15',
    detail: 'M10 3.1h4a1.1 1.1 0 0 1 1.1 1.1v1A1.1 1.1 0 0 1 14 6.3h-4a1.1 1.1 0 0 1-1.1-1.1v-1A1.1 1.1 0 0 1 10 3.1z M8.8 13l2.2 2.2 4.5-4.6',
  },
  settings: {
    shape: 'M10.1 3.7l.5-1h2.8l.5 1 .4 1.6 1.6.9 1.6-.5 1.1.1L20 8.2l-.5 1-1.2 1.1v2l1.2 1.1.5 1-1.4 2.4-1.1.1-1.6-.5-1.6.9-.4 1.6-.5 1h-2.8l-.5-1-.4-1.6-1.6-.9-1.6.5-1.1-.1L4 14.4l.5-1 1.2-1.1v-2L4.5 9.2l-.5-1 1.4-2.4 1.1-.1 1.6.5 1.6-.9z',
    detail: 'M15 11.3a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  },
  admin: {
    shape: 'M12 2.8l7.7 3v5.9c0 4.1-3.1 7.4-7.7 9.5-4.6-2.1-7.7-5.4-7.7-9.5V5.8z',
    detail: 'M8.8 11.7l2.2 2.2 4.4-4.5',
  },
};

export function TabIcon({ name, focused, size = 24 }: { name: TabIconName; focused: boolean; size?: number }) {
  const { shape, detail } = symbols[name];
  const tile = size >= 26;
  const cool = name === 'homework' || name === 'settings';
  const tint = cool ? '#EDE8F1' : '#E4EDE5';
  const stroke = focused || !cool ? ios.blue : '#796B88';
  return (
    <Svg width={size} height={size} viewBox={tile ? '0 0 32 32' : '0 0 24 24'} accessible={false}>
      {tile ? <Rect x={0.5} y={0.5} width={31} height={31} rx={9} fill={focused ? '#D6E5D8' : tint} /> : null}
      <G transform={tile ? 'translate(4 4)' : undefined} stroke={stroke} strokeWidth={focused ? 1.85 : 1.65} strokeLinejoin="round" strokeLinecap="round">
        <Path d={shape} fill={focused ? '#D8E7DA' : 'none'} />
        <Path d={detail} fill="none" />
      </G>
    </Svg>
  );
}
