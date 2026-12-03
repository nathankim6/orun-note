import { Platform, StyleSheet, type ViewStyle } from 'react-native';
import { fontFamily } from '@/theme';

export const plum = '#474151';
export const muted = '#695F72';
export const sage = '#52796A';
const line = 'rgba(73,72,63,.13)';
const font = fontFamily ? { fontFamily } : {};
const web = (style: Record<string, unknown>): ViewStyle => Platform.OS === 'web' ? style as ViewStyle : {};
const displayFont = Platform.select({ web: '"Arial Black", "Helvetica Neue", Arial, sans-serif', ios: 'Helvetica Neue', android: 'sans-serif-black' });

export const styles = StyleSheet.create({
  fill: { flex: 1 },
  canvas: { flex: 1, backgroundColor: '#F3F3EE' },
  head: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 15, backgroundColor: '#FFFFFC', paddingHorizontal: 23, borderBottomWidth: 1, borderBottomColor: line },
  brand: { flexDirection: 'row', gap: 9, alignItems: 'center' },
  brandName: { ...font, fontSize: 19, lineHeight: 26, color: plum, fontWeight: '700', letterSpacing: -.95 },
  divider: { height: 17, width: 1, backgroundColor: '#DCDAD6' },
  crumb: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  crumbText: { ...font, color: muted, fontSize: 13, lineHeight: 19 },
  academy: { ...font, color: muted, fontSize: 10, lineHeight: 15, fontWeight: '700', letterSpacing: 1.7 },
  workspace: { flex: 1, flexDirection: 'row' },
  rail: { width: 202, backgroundColor: '#FCFCF9', paddingHorizontal: 14, paddingTop: 30, paddingBottom: 16, borderRightWidth: 1, borderRightColor: line },
  navHeading: { ...font, color: muted, fontSize: 12, lineHeight: 18, fontWeight: '600', marginLeft: 13, marginBottom: 9 },
  navItem: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingHorizontal: 12, minHeight: 45, borderRadius: 10, marginBottom: 4 },
  navText: { ...font, color: plum, fontSize: 14, lineHeight: 21, fontWeight: '500' },
  navActive: { backgroundColor: '#DFEAE1' },
  navActiveText: { color: '#354E43', fontWeight: '700' },
  railFoot: { marginTop: 'auto', borderTopWidth: 1, borderTopColor: line, paddingTop: 12 },
  main: { flex: 1, backgroundColor: '#F4F3EE', ...web({ backgroundImage: 'radial-gradient(ellipse at 95% 72%,rgba(226,220,232,.45),transparent 58%),linear-gradient(130deg,#F1F4EE,#F6F4EF 62%,#F1EFED)' }) },
  scroll: { flexGrow: 1, alignItems: 'center' },
  sheet: {
    width: '100%', maxWidth: 1280, backgroundColor: '#FBFAF7', borderRadius: 24,
    borderWidth: 1, borderColor: '#E0DFD5', shadowColor: '#5C5147', shadowOpacity: .06, shadowRadius: 15, shadowOffset: { width: 0, height: 4 }, elevation: 2,
    ...web({ backdropFilter: 'var(--orun-frost, blur(16px) saturate(110%))', WebkitBackdropFilter: 'var(--orun-frost, blur(16px) saturate(110%))', boxShadow: 'inset 0 1px 0 #fff, 0 6px 25px -17px rgba(60,50,35,.22)' }),
  },
  content: { minWidth: 0, zIndex: 1 },
  eyebrow: { ...font, color: plum, fontSize: 20, lineHeight: 28, fontWeight: '700', letterSpacing: -.85, marginBottom: 12 },
  display: { fontFamily: displayFont, fontWeight: '900', includeFontPadding: false, color: plum },
  displaySage: { color: sage },
  title: { ...font, fontSize: 34, lineHeight: 46, color: plum, letterSpacing: -1.6, fontWeight: '700' },
  body: { ...font, color: muted, fontSize: 15, lineHeight: 24, letterSpacing: -.3, textAlign: 'justify', marginTop: 17 },
  actions: { marginTop: 22, gap: 9, flexWrap: 'wrap', alignItems: 'flex-start' },
  button: { minHeight: 47, paddingVertical: 9, paddingHorizontal: 15, borderRadius: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, backgroundColor: sage },
  actionText: { ...font, color: '#FFFFFF', fontSize: 15, lineHeight: 22, fontWeight: '600', letterSpacing: -.36 },
  googleMark: { height: 24, width: 24, backgroundColor: 'white', borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  secondaryBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 13, minHeight: 47, borderRadius: 11, borderWidth: 1, borderColor: '#D5D6C9', backgroundColor: '#F5F5EE' },
  secondary: { ...font, fontWeight: '600', fontSize: 14, lineHeight: 21, color: '#4F594F' },
  apple: { height: 47, width: '100%', maxWidth: 345, marginTop: 9 },
  art: { alignItems: 'center', justifyContent: 'center', alignSelf: 'center', ...web({ maskImage: 'linear-gradient(to right,transparent,#000 10%,#000 91%,transparent),linear-gradient(to bottom,transparent,#000 4%,#000 96%,transparent)', maskComposite: 'intersect' }) },
  image: { width: '100%', height: '100%' },
  help: { maxWidth: 1280, width: '100%', marginTop: 17, paddingHorizontal: 5 },
  guideRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  guideTitle: { ...font, color: plum, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  guideCopy: { ...font, color: muted, fontSize: 13, lineHeight: 21, marginTop: 4, textAlign: 'justify' },
  foot: { maxWidth: 1280, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: 10, flexWrap: 'wrap', paddingTop: 10, paddingHorizontal: 5 },
  footItem: { flexDirection: 'row', gap: 6, alignItems: 'center', flexShrink: 1, minHeight: 32 },
  footText: { ...font, color: muted, fontSize: 12, lineHeight: 18, flexShrink: 1 },
  fieldGroup: { marginTop: 20, gap: 10, width: '100%', maxWidth: 390 },
  field: { minHeight: 49, borderWidth: 1, borderRadius: 11, borderColor: '#BDBFB2', paddingHorizontal: 13, backgroundColor: '#FFFFFC', flexDirection: 'row', alignItems: 'center', gap: 9 },
  fieldFocused: { borderColor: sage, ...web({ boxShadow: '0 0 0 3px rgba(82,121,106,.14)' }) },
  fieldError: { borderColor: '#AD4356' },
  fieldInput: { ...font, flex: 1, minWidth: 0, paddingVertical: 11, fontSize: 17, lineHeight: 24, fontWeight: '600', letterSpacing: 1.7, color: plum },
  accountRow: { maxWidth: 390, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 13 },
  accountText: { ...font, flex: 1, minWidth: 0, color: plum, fontSize: 14 },
  textBtn: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  switchAccount: { ...font, fontSize: 13, fontWeight: '600', color: sage },
  error: { ...font, marginTop: 12, textAlign: 'justify', color: '#943649', fontSize: 14, lineHeight: 21 },
});
