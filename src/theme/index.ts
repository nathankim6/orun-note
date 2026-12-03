import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Semantic colors shared by the reader and the app's light surfaces. */
export const ios = {
  blue: '#294DCA', bluePressed: '#1D3BA6', green: '#218858', red: '#C3334D', orange: '#B96917', yellow: '#F4BA38',
  pink: '#FF2D55', purple: '#AF52DE', indigo: '#5856D6', teal: '#30B0C7', cyan: '#32ADE6', mint: '#00C7BE', brown: '#A2845E',
  gray: '#64758D', gray2: '#8492A7', gray3: '#9BAAC0', gray4: '#C8D3E1', gray5: '#DFE7F3', gray6: '#F0F4FA',
  label: '#172540', secondaryLabel: '#53647D', tertiaryLabel: '#64758D',
  separator: 'rgba(76,99,137,0.17)', opaqueSeparator: '#CDD7E6',
  fill: 'rgba(77,102,152,0.20)', secondaryFill: 'rgba(77,102,152,0.14)', tertiaryFill: 'rgba(77,102,152,0.09)',
  groupedBg: '#EDF2FB', cell: '#FFFFFF', cellPressed: '#E4EBF8',
};
/** Kept for older callers. */
export const palette = {
  teal: ios.teal, tealDark: '#1E8FA3', tealLight: 'rgba(48,176,199,0.15)', tealSoft: 'rgba(48,176,199,0.08)',
  amber: ios.orange, amberLight: 'rgba(255,149,0,0.14)', red: ios.red, redLight: 'rgba(255,59,48,0.12)',
  green: ios.green, greenLight: 'rgba(52,199,89,0.14)', blue: ios.blue, blueLight: 'rgba(0,122,255,0.12)', purple: ios.purple, yellow: ios.yellow,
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
  bg: ios.groupedBg, surface: '#FFFFFF', surfaceAlt: ios.gray6, text: ios.label, textMuted: ios.secondaryLabel, textFaint: ios.tertiaryLabel,
  border: ios.separator, primary: ios.blue, primaryText: '#FFFFFF', primarySoft: '#E3EAFC', accent: ios.orange,
  danger: ios.red, dangerSoft: '#FCEAEF', success: ios.green, successSoft: '#E0F2E8', info: ios.blue, infoSoft: '#E8EEFC',
  overlay: 'rgba(18,32,60,0.35)', paper: '#FFFFFF', inkDefault: '#1C1C1E',
  separator: ios.separator, fill: ios.tertiaryFill, fillTertiary: 'rgba(77,102,152,0.065)', cellPressed: ios.cellPressed, primaryPressed: ios.bluePressed, star: ios.yellow,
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
  bgGradient: ['#F7FAFE', '#E8EFFB', '#EFF0FB'] as const,
  blobA: '#DBE7FA', blobB: '#E2E2F6', blobC: '#E2EFF5',
  panel: 'rgba(255,255,255,0.82)', navigation: 'rgba(247,250,255,0.9)', edge: 'rgba(113,139,181,0.22)',
  shadow: { shadowColor: '#28416A', shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 },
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
