import { Platform, StyleSheet, type ViewStyle } from 'react-native';
import { fontFamily } from '@/theme';

export const ink = '#142343';
export const muted = '#52627C';
export const cobalt = '#254FCC';

const font = fontFamily ? { fontFamily } : {};
const web = (style: Record<string, unknown>): ViewStyle => Platform.OS === 'web' ? style as ViewStyle : {};

export const styles = StyleSheet.create({
  fill: { flex: 1 },
  canvas: {
    flex: 1, backgroundColor: '#EEF3FB',
    ...web({ backgroundImage: 'radial-gradient(ellipse at 12% 13%,rgba(234,249,255,.98),transparent 47%),radial-gradient(ellipse at 92% 38%,rgba(203,215,255,.75),transparent 52%),radial-gradient(ellipse at 44% 98%,rgba(215,231,255,.8),transparent 54%),linear-gradient(145deg,#F8FBFF,#EDF3FD 55%,#F4F4FF)' }),
  },
  scroll: { flexGrow: 1, alignItems: 'center' },
  shell: { width: '100%', maxWidth: 1192, flexGrow: 1 },
  header: { minHeight: 80, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderColor: 'rgba(62,89,135,.12)' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { ...font, fontSize: 21, lineHeight: 28, color: ink, fontWeight: '700', letterSpacing: -1.25 },
  academy: { ...font, fontSize: 11, lineHeight: 16, fontWeight: '700', letterSpacing: 2.2, color: '#455773' },
  main: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  spread: { width: '100%', alignItems: 'center' },
  hero: { minWidth: 0, width: '100%' },
  heroTitle: { ...font, fontWeight: '700', color: ink, letterSpacing: -3.2 },
  heroCopy: { ...font, color: muted, marginTop: 10, fontSize: 16, lineHeight: 25, letterSpacing: -.35, textAlign: 'justify' },
  art: {
    alignSelf: 'center', width: '100%', overflow: 'hidden',
    ...web({ mixBlendMode: 'multiply' }),
  },
  image: { width: '100%', height: '100%' },
  panel: {
    width: '100%', maxWidth: 440, backgroundColor: 'rgba(253,254,255,.83)', borderRadius: 30,
    borderWidth: 1, borderColor: 'rgba(255,255,255,.98)', shadowColor: '#536A99',
    shadowOffset: { width: 0, height: 14 }, shadowOpacity: .15, shadowRadius: 36, elevation: 4,
    ...web({ backdropFilter: 'var(--orun-frost, blur(28px) saturate(128%))', WebkitBackdropFilter: 'var(--orun-frost, blur(28px) saturate(128%))', backgroundImage: 'linear-gradient(135deg,rgba(255,255,255,.75),rgba(248,252,255,.31) 60%,rgba(234,241,255,.34))', boxShadow: 'inset 0 1px 0 white,0 20px 54px -27px rgba(45,70,128,.38),0 2px 9px -5px rgba(45,70,128,.12)' }),
  },
  emblem: {
    width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#EAF1FF', borderWidth: 1, borderColor: '#D5E2FF',
    ...web({ backgroundImage: 'linear-gradient(145deg,#F4F8FF,#E3EDFF)', boxShadow: 'inset 0 1px 0 #FFF' }),
  },
  panelTitle: { ...font, fontSize: 30, lineHeight: 41, fontWeight: '700', letterSpacing: -1.65, color: ink, marginTop: 17 },
  body: { ...font, fontSize: 15, lineHeight: 24, letterSpacing: -.3, color: muted, textAlign: 'justify', marginTop: 6 },
  actions: { gap: 10, marginTop: 24 },
  button: { minHeight: 53, borderRadius: 15, paddingHorizontal: 15, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: cobalt, ...web({ boxShadow: '0 4px 10px -5px rgba(37,79,204,.5)' }) },
  actionTitle: { ...font, flex: 1, fontSize: 16, lineHeight: 23, letterSpacing: -.3, fontWeight: '600', color: '#FFFFFF' },
  googleMark: { width: 31, height: 31, borderRadius: 10, backgroundColor: 'white', alignItems: 'center', justifyContent: 'center' },
  apple: { height: 53, width: '100%' },
  help: { marginTop: 22, borderLeftWidth: 2, borderLeftColor: '#C0D3FC', paddingLeft: 12 },
  helpHeading: { ...font, fontWeight: '600', fontSize: 13, lineHeight: 19, color: '#354767' },
  helpCopy: { ...font, fontSize: 13, lineHeight: 20, color: muted, textAlign: 'justify', marginTop: 3, letterSpacing: -.18 },
  switchRow: { marginTop: 22, paddingTop: 6, borderTopWidth: 1, borderColor: 'rgba(68,93,134,.12)' },
  switchButton: { minHeight: 44, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5 },
  secondary: { ...font, color: '#405679', fontWeight: '600', fontSize: 13, lineHeight: 20 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 18, borderTopWidth: 1, borderTopColor: 'rgba(62,89,135,.12)', paddingVertical: 10 },
  footItem: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32, flexShrink: 1 },
  footText: { ...font, flexShrink: 1, fontSize: 12, lineHeight: 18, color: muted },
  field: { minHeight: 52, borderWidth: 1, borderRadius: 13, borderColor: '#B9C8DF', paddingHorizontal: 14, backgroundColor: 'rgba(255,255,255,.8)', flexDirection: 'row', alignItems: 'center', gap: 10 },
  fieldFocused: { borderColor: cobalt, ...web({ boxShadow: '0 0 0 3px rgba(65,113,229,.14)' }) },
  fieldError: { borderColor: '#AB3849' },
  fieldInput: { ...font, flex: 1, minWidth: 0, paddingVertical: 12, fontSize: 17, lineHeight: 24, fontWeight: '600', letterSpacing: 1.8, color: ink },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 15, justifyContent: 'space-between' },
  accountText: { ...font, flex: 1, minWidth: 0, color: ink, fontSize: 14 },
  switchAccount: { ...font, color: cobalt, fontWeight: '600', fontSize: 13, lineHeight: 20 },
  error: { ...font, marginTop: 12, textAlign: 'justify', color: '#9C2A39', fontSize: 14, lineHeight: 21 },
});
