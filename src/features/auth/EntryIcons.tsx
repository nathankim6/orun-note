import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/** The layered pages also work at the small size used in the wordmark. */
export function NoteMark({ size = 34 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" accessible={false}>
      <Defs>
        <LinearGradient id="noteCover" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#4486FF" />
          <Stop offset="1" stopColor="#2448CA" />
        </LinearGradient>
      </Defs>
      <Rect x="1" y="1" width="34" height="34" rx="10" fill="url(#noteCover)" />
      <Path d="m9 22 7.5 4.2c.9.5 1.8.5 2.7.1l8.2-4.3M9 18.3l7.5 4.2c.9.5 1.8.5 2.7.1l8.2-4.3" fill="none" stroke="#CEE5FF" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="m9 14.5 8-4.1a2 2 0 0 1 1.9 0l8.1 4.1-8 4.2a2.2 2.2 0 0 1-2 0Z" fill="white" />
    </Svg>
  );
}

export function GoogleMark() {
  return (
    <Svg width={20} height={20} viewBox="0 0 48 48" accessible={false}>
      <Path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.42h11a9.4 9.4 0 0 1-4.08 6.16v5.12h6.6c3.85-3.55 6.09-8.78 6.09-14.78Z" />
      <Path fill="#34A853" d="M24 44c5.5 0 10.13-1.83 13.51-4.96l-6.59-5.12c-1.83 1.23-4.17 1.97-6.92 1.97-5.32 0-9.83-3.59-11.45-8.42H5.74v5.28A20.4 20.4 0 0 0 24 44Z" />
      <Path fill="#FBBC05" d="M12.55 27.47a12.24 12.24 0 0 1 0-7.59V14.6H5.74a20.18 20.18 0 0 0 0 18.15Z" />
      <Path fill="#EA4335" d="M24 11.47c3 0 5.68 1.03 7.8 3.07l5.8-5.8C34.1 5.46 29.5 3.45 24 3.45c-7.96 0-14.83 4.57-18.26 11.15l6.81 5.28c1.62-4.83 6.13-8.41 11.45-8.41Z" />
    </Svg>
  );
}

const symbol = {
  student: 'M3 9 12 4l9 5-9 5-9-5Zm4 3v4c3 3 7 3 10 0v-4m4-3v6',
  admin: 'M12 3 4.5 6v5.2c0 4.8 3 7.8 7.5 9.8 4.5-2 7.5-5 7.5-9.8V6L12 3Zm-3 9 2 2 4-4',
  key: 'M14 3a6 6 0 0 0-5.2 9L3 18v3h3v-2h2v-2h2l2.2-2.2A6 6 0 1 0 14 3Zm2 4h.01',
  time: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-5v5l3 2',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm9 6 6 6-6 6',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3m-11 0h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1Zm6 4v2',
  browser: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm-2 5h18',
  external: 'M7 17 17 7M7 7h10v10',
} as const;

export function EntryIcon({ name, color, size = 20 }: { name: keyof typeof symbol; color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      <Path d={symbol[name]} fill="none" stroke={color} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
