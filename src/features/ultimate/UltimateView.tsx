import { useCallback, useRef, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, BackHandler, Linking, Platform, StyleSheet } from 'react-native';
import { WebView as RNWebView } from 'react-native-webview';
// Same typing workaround as HomeworkView: the package's class types don't match this RN version; runtime is fine.
const WebView: any = RNWebView;
import { useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import { ULTIMATE_ALLOWED, ultimateUrl } from './config';
import { buildBridgeScript, parseBridgeMessage, BridgeMessage } from './bridge';

/** One orunvoca page inside the app. `path` changes (tab switch) reload the view at that page. */
export function UltimateView({ path, account, onState }: { path: string; account: string; onState: (m: BridgeMessage) => void }) {
  const { colors } = useTheme(); const ref = useRef<any>(null);
  const [canBack, setCanBack] = useState(false); const [loading, setLoading] = useState(true); const [err, setErr] = useState<string | null>(null); const [key, setKey] = useState(0);
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'android') return; const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (canBack) { ref.current?.goBack(); return true; } return false; }); return () => sub.remove();
  }, [canBack]));
  if (err) return (
    <View style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={40} color={colors.textFaint} />
      <Text style={{ marginTop: 10, color: colors.text, fontWeight: '700' }}>옳은보카를 불러오지 못했어요</Text>
      <Text style={{ marginTop: 4, color: colors.textMuted, fontSize: 12 }}>{err}</Text>
      <Pressable accessibilityRole="button" onPress={() => { setErr(null); setKey((k) => k + 1); }} style={[styles.retry, { backgroundColor: colors.primary }]}><Text style={{ color: '#fff', fontWeight: '700' }}>다시 시도</Text></Pressable>
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.bar}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로" disabled={!canBack} onPress={() => ref.current?.goBack()} style={{ padding: 8, opacity: canBack ? 1 : 0.3 }}><Ionicons name="chevron-back" size={22} color={colors.primary} /></Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="새로고침" onPress={() => ref.current?.reload()} style={{ padding: 8 }}><Ionicons name="refresh" size={20} color={colors.primary} /></Pressable>
        <View style={{ flex: 1 }} />
        {loading && <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 10 }} />}
      </View>
      <WebView key={`${key}:${path}`} ref={ref} source={{ uri: ultimateUrl(path) }}
        injectedJavaScriptBeforeContentLoaded={buildBridgeScript(path, account)}
        onMessage={(e: any) => { const m = parseBridgeMessage(e.nativeEvent.data); if (m) onState(m); }}
        onLoadStart={() => setLoading(true)} onLoadEnd={() => setLoading(false)} onNavigationStateChange={(n: any) => setCanBack(n.canGoBack)}
        onError={(e: any) => setErr(e.nativeEvent.description || '네트워크를 확인해 주세요')}
        onHttpError={(e: any) => { if (e.nativeEvent.statusCode >= 500) setErr(`서버 오류 (${e.nativeEvent.statusCode})`); }}
        onShouldStartLoadWithRequest={(r: any) => { if (r.url.startsWith('about:') || r.url.startsWith('blob:') || r.url.startsWith('data:') || ULTIMATE_ALLOWED.test(r.url)) return true; Linking.openURL(r.url).catch(() => {}); return false; }}
        javaScriptEnabled domStorageEnabled sharedCookiesEnabled allowsBackForwardNavigationGestures
        allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} setSupportMultipleWindows={false} textZoom={100}
        style={{ flex: 1, backgroundColor: '#fff' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, backgroundColor: 'rgba(249,249,249,0.97)', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(60,60,67,0.29)' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  retry: { marginTop: 14, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
});
