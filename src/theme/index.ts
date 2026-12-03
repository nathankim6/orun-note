import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Semantic colors shared by the reader and the app's light surfaces. */
export const ios = {
  blue: '#52796A', bluePressed: '#3D6153', green: '#52765D', red: '#A84A52', orange: '#9D6A38', yellow: '#E4B765',
  pink: '#AA687A', purple: '#86729B', indigo: '#74698F', teal: '#557D78', cyan: '#677F96', mint: '#699582', brown: '#937657',
  gray: '#746D77', gray2: '#918994', gray3: '#AEA6AD', gray4: '#D2CCC7', gray5: '#EAE5E0', gray6: '#F4F1EB',
  label: '#474151', secondaryLabel: '#655E69', tertiaryLabel: '#746D77',
  separator: 'rgba(97,84,77,0.14)', opaqueSeparator: '#DED8D0',
  fill: 'rgba(105,100,92,0.18)', secondaryFill: 'rgba(105,100,92,0.12)', tertiaryFill: 'rgba(105,100,92,0.08)',
  groupedBg: '#F7F5EF', cell: '#FFFFFF', cellPressed: '#E8EEE7',
};
/** Kept for older callers. */
export const palette = {
  teal: ios.teal, tealDark: '#3F655C', tealLight: '#DEEDE4', tealSoft: '#EEF4EF',
  amber: ios.orange, amberLight: '#F5EADD', red: ios.red, redLight: '#F9E8E8',
  green: ios.green, greenLight: '#E5EFE6', blue: ios.blue, blueLight: '#E1EBE3', purple: ios.purple, yellow: ios.yellow,
};

export type ThemeColors = {
  bg: string; surface: string; surfaceAlt: string; text: string; textMuted: string; textFaint: string;
  border: string; primary: string; primaryText: string; primarySoft: string; accent: string;
  danger: string; dangerSoft: string; success: string; successSoft: string; info: string; infoSoft: string;
  overlay: string; paper: string; inkDefault: string;
  /** Apple semantic extras */
  separator: string; fill: string; fillTertiary: string; cellPressed: string; primaryPressed: string; star: string;
};

// Light appearance only. Key names are unchanged so every screen (incl. the viewer) keeps working.
export const lightColors: ThemeColors = {
  bg: ios.groupedBg, surface: '#FFFEFB', surfaceAlt: ios.gray6, text: ios.label, textMuted: ios.secondaryLabel, textFaint: ios.tertiaryLabel,
  border: ios.separator, primary: ios.blue, primaryText: '#FFFFFF', primarySoft: '#E1EBE3', accent: ios.orange,
  danger: ios.red, dangerSoft: '#F9E8E8', success: ios.green, successSoft: '#E5EFE6', info: ios.blue, infoSoft: '#EAF0EA',
  overlay: 'rgba(57,49,54,0.32)', paper: '#FFFFFF', inkDefault: '#1C1C1E',
  separator: ios.separator, fill: ios.tertiaryFill, fillTertiary: 'rgba(105,100,92,0.06)', cellPressed: ios.cellPressed, primaryPressed: ios.bluePressed, star: ios.yellow,
};
export const darkColors: ThemeColors = {
  bg: '#000000', surface: '#1C1C1E', surfaceAlt: '#2C2C2E', text: '#FFFFFF', textMuted: 'rgba(235,235,245,0.6)', textFaint: 'rgba(235,235,245,0.3)',
  border: 'rgba(84,84,88,0.6)', primary: '#0A84FF', primaryText: '#FFFFFF', primarySoft: 'rgba(10,132,255,0.2)', accent: '#FF9F0A',
  danger: '#FF453A', dangerSoft: 'rgba(255,69,58,0.2)', success: '#30D158', successSoft: 'rgba(48,209,88,0.2)', info: '#0A84FF', infoSoft: 'rgba(10,132,255,0.2)',
  overlay: 'rgba(0,0,0,0.5)', paper: '#F3F1EA', inkDefault: '#1B1B1F',
  separator: 'rgba(84,84,88,0.6)', fill: 'rgba(118,118,128,0.24)', fillTertiary: 'rgba(118,118,128,0.18)', cellPressed: '#3A3A3C', primaryPressed: '#0060DF', star: '#FFD60A',
};
/** Frosted navigation, quiet paper surfaces and the canvas beneath them. */
export const glass = {
  bgGradient: ['#FBF9F4', '#F7F5EF', '#F5F2EC'] as const,
  blobA: '#E4EBE2', blobB: '#ECE5ED', blobC: '#EEE6D8',
  panel: 'rgba(255,254,251,0.90)', navigation: 'rgba(253,252,249,0.93)', edge: 'rgba(111,99,88,0.16)',
  shadow: { shadowColor: '#4C423C', shadowOpacity: 0.055, shadowRadius: 13, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 15, xl: 20, pill: 999 };
/** San Francisco on Apple platforms; the platform UI font elsewhere (Hangul falls back to Apple SD Gothic Neo / Malgun Gothic / Noto Sans KR). */
export const fontFamily = Platform.select({ web: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Apple SD Gothic Neo", "Segoe UI", "Malgun Gothic", Roboto, "Noto Sans KR", sans-serif', default: undefined });
const f = fontFamily ? { fontFamily } : {};
export const type = {
  largeTitle: { ...f, fontSize: 36, fontWeight: '700' as const, letterSpacing: -1.3, lineHeight: 46 },
  h1: { ...f, fontSize: 28, fontWeight: '700' as const, letterSpacing: -0.9, lineHeight: 36 },
  h2: { ...f, fontSize: 22, fontWeight: '700' as const, letterSpacing: -0.55, lineHeight: 30 },
  h3: { ...f, fontSize: 17, fontWeight: '600' as const, lineHeight: 22 },
  title3: { ...f, fontSize: 20, fontWeight: '600' as const, lineHeight: 25 },
  body: { ...f, fontSize: 16, fontWeight: '400' as const, lineHeight: 22 },
  bodyBold: { ...f, fontSize: 16, fontWeight: '600' as const, lineHeight: 22 },
  callout: { ...f, fontSize: 16, fontWeight: '400' as const, lineHeight: 21 },
  subhead: { ...f, fontSize: 15, fontWeight: '400' as const, lineHeight: 20 },
  footnote: { ...f, fontSize: 13, fontWeight: '400' as const, lineHeight: 18 },
  caption: { ...f, fontSize: 12, fontWeight: '400' as const, lineHeight: 16 },
  caption2: { ...f, fontSize: 11, fontWeight: '400' as const, lineHeight: 13 },
  label: { ...f, fontSize: 13, fontWeight: '600' as const, lineHeight: 18 },
};

export function useTheme() {
  // Light appearance only (system/dark modes removed by request).
  return { colors: lightColors, dark: false, spacing, radius, type };
}

/**
 * Size of the app's content area: the window minus the left/right safe areas. The root layout keeps every screen
 * inside those side insets (landscape notch, Android side navigation bar, iPhone Duo inner display whose status bar
 * sits on the right edge), so width-based layout must use this, not the raw window width. Portrait phones and
 * iPads have zero side insets, so their layout is unchanged. Follows window resizes (fold/unfold, Split View).
 */
export function useContentSize() {
  const win = useWindowDimensions(); const insets = useSafeAreaInsets();
  return { width: Math.max(0, win.width - (insets.left ?? 0) - (insets.right ?? 0)), height: win.height, windowWidth: win.width };
}

export function useLayout() {
  const { width, height } = useContentSize();
  const isTablet = Math.min(width, height) >= 600;
  const isWide = width >= 900;
  const columns = width >= 1200 ? 6 : width >= 900 ? 5 : width >= 600 ? 4 : 2;
  return { width, height, isTablet, isWide, columns, landscape: width > height };
}
