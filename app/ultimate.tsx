import { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, type, ios } from '@/theme';
import { useSession } from '@/store/session';
import { api, HwSession } from '@/lib/api';
import { ULTIMATE_TABS, UltimateTab, isUltimateTab, ultimatePath } from '@/features/ultimate/config';
import { UltimateView } from '@/features/ultimate/UltimateView';
import { useUltimateState } from '@/features/ultimate/useUltimateState';

/** 옳은보카 얼티밋: 연습 · 시험 · 전자책 — orunhomework's /student/ultimate pages, signed in with the student's homework login. */
export default function UltimateRoute() {
  const { colors } = useTheme(); const insets = useSafeAreaInsets(); const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const role = useSession((s) => s.role); const student = useSession((s) => s.student); const cred = useSession((s) => s.cred);
  const [tab, setTab] = useState<UltimateTab>(isUltimateTab(params.tab) ? params.tab : 'practice');
  useEffect(() => { if (isUltimateTab(params.tab)) setTab(params.tab); }, [params.tab]);
  // Same login entry the 홈워크 tab writes into orunhomework.com (null → the page shows its own login).
  const [session, setSession] = useState<HwSession | null | undefined>(undefined);
  useEffect(() => { let live = true; api.homeworkSession(cred()).then((r) => { if (live) setSession(r.session); }).catch(() => { if (live) setSession(null); }); return () => { live = false; }; }, [role, student?.code]);
  const { level } = useUltimateState(role === 'student' ? student?.code : null);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} hitSlop={8} style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}><Ionicons name="chevron-back" size={24} color={ios.blue} /><Text style={[type.body, { color: ios.blue }]}>내 교재</Text></Pressable>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={[type.h3, { color: colors.text }]}>옳은보카 얼티밋</Text>
          {session?.name ? <Text numberOfLines={1} style={[type.caption, { color: colors.textMuted }]}>{session.name}{level ? ` · PART ${level}` : ''}</Text> : null}
        </View>
        <View accessibilityRole="tablist" style={styles.tabs}>
          {ULTIMATE_TABS.map((t) => {
            const on = tab === t.k;
            return (
              <Pressable key={t.k} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={t.label} onPress={() => setTab(t.k)}
                style={({ pressed }) => [styles.tab, on && styles.tabOn, pressed && { opacity: 0.7 }]}>
                <Ionicons name={t.icon as any} size={16} color={on ? '#fff' : ios.secondaryLabel} />
                <Text style={[type.footnote, { fontWeight: '600', color: on ? '#fff' : ios.secondaryLabel }]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ flex: 1, paddingBottom: insets.bottom }}>
        {session === undefined
          ? <View style={styles.center}><ActivityIndicator color={colors.primary} /><Text style={[type.subhead, { color: colors.textMuted, marginTop: 10 }]}>홈워크에 연결하는 중…</Text></View>
          : <UltimateView path={ultimatePath(tab, level)} session={session} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(60,60,67,0.29)', backgroundColor: 'rgba(255,255,255,0.96)' },
  close: { flexDirection: 'row', alignItems: 'center', height: 44, paddingRight: 4 },
  tabs: { flexDirection: 'row', backgroundColor: ios.tertiaryFill, borderRadius: 12, padding: 3, gap: 2 },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, minHeight: 36, borderRadius: 10 },
  tabOn: { backgroundColor: '#3E6B57' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
