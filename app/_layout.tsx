import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Platform } from 'react-native';
import { useTheme } from '@/theme';
import { useDocsStore } from '@/store/docs';
import { useSession } from '@/store/session';
import { Toast, T } from '@/components/ui';
import { useContentProtection } from '@/lib/security';
import { captureProtectionRequired } from '@/lib/capturePolicy';
import { Logo } from '@/components/Logo';
import { UpdateGate } from '@/components/UpdateGate';
import { supabase } from '@/lib/supabase';
import { GlassBackground } from '@/components/Glass';
import { reportError, flushNativeCrashes } from '@/lib/diag';
import { useOtaUpdateResumeCheck } from '@/lib/otaUpdates';
import { usePushRegistration, usePushNavigation } from '@/lib/push';

const ErrorUtilsAny = (globalThis as any).ErrorUtils;
if (ErrorUtilsAny && !(globalThis as any).__paperlyErrorHandlerInstalled) {
  (globalThis as any).__paperlyErrorHandlerInstalled = true;
  const prev = ErrorUtilsAny.getGlobalHandler?.();
  ErrorUtilsAny.setGlobalHandler((err: any, isFatal?: boolean) => {
    try { useDocsStore.getState().showToast('오류: ' + (err?.message ?? String(err)).slice(0, 140)); } catch {}
    reportError('js', err, isFatal ? 'fatal' : '');
    if (!isFatal && prev) prev(err, isFatal);
    console.error('Unhandled JS error', err);
  });
}

// Web-only affordances complement native focus styling and transparency preferences.
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('orun-web-css')) {
  document.documentElement.lang = 'ko';
  const st = document.createElement('style'); st.id = 'orun-web-css';
  st.textContent = `
    html, body { overscroll-behavior: none; }
    :is(button, a, input, textarea, select, [tabindex], [role="button"], [role="switch"], [role="tab"]):focus-visible {
      outline: 2px solid #436B59 !important;
      outline-offset: -2px;
    }
    @media (prefers-reduced-transparency: reduce), (forced-colors: active) {
      :root { --orun-frost: none; }
    }
  `;
  document.head.appendChild(st);
}

/** Keeps all screens out of the left/right safe areas (see useContentSize). Background still fills the display. */
function SideSafeArea({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={{ flex: 1, marginLeft: insets.left, marginRight: insets.right }}>{children}</View>;
}

export default function RootLayout() {
  const { colors, dark } = useTheme(); const toast = useDocsStore((s) => s.toast); const showToast = useDocsStore((s) => s.showToast);
  const { role, hydrated, refreshMe } = useSession(); const studentCode = useSession((s) => s.student?.code ?? null); const segments = useSegments(); const router = useRouter();
  // Push (옳은보카 얼티밋 22:00 reminder): register on app start / after login, open the named screen when tapped.
  usePushRegistration(hydrated && role === 'student' ? studentCode : null);
  usePushNavigation(hydrated && role === 'student' && !!segments[0] && segments[0] !== '(auth)' && segments[0] !== 'auth');
  const captureProtected = captureProtectionRequired(role, hydrated);
  const { hidden, attempts, protectionPending } = useContentProtection(captureProtected);
  useOtaUpdateResumeCheck();
  useEffect(() => { if (captureProtected && attempts > 0) showToast('보안 정책에 따라 화면 캡처가 차단되었어요'); }, [captureProtected, attempts]);
  useEffect(() => { if (hydrated) flushNativeCrashes(); }, [hydrated]);
  useEffect(() => { if (!hydrated) return; refreshMe(); const { data } = supabase.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED' || ev === 'SIGNED_OUT') refreshMe(); }); return () => data.subscription.unsubscribe(); }, [hydrated]);
  useEffect(() => { if (!hydrated) return; const inAuth = segments[0] === '(auth)'; const inCallback = segments[0] === 'auth'; if (inCallback) return; if (!role && !inAuth) router.replace('/(auth)/code'); else if (role && inAuth) router.replace('/(tabs)'); }, [hydrated, role, segments[0]]);
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GlassBackground>
          <StatusBar style={dark ? 'light' : 'dark'} />
          <SideSafeArea>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="viewer/[docId]" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="review-videos" options={{ animation: 'fade', gestureEnabled: false, contentStyle: { backgroundColor: '#F6F6FB' } }} />
            <Stack.Screen name="ultimate" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="auth/callback" />
          </Stack>
          </SideSafeArea>
          <Toast message={toast} />
          <UpdateGate />
          {(hidden || protectionPending) && <View style={{ position: 'absolute', inset: 0, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}><Logo size={48} /><T variant="caption" color={colors.textMuted} style={{ marginTop: 12 }}>콘텐츠 보호를 위해 화면을 가렸어요</T></View>}
        </GlassBackground>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
