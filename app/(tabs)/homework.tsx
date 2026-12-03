import { useEffect, useState } from 'react';
import { View, ActivityIndicator, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, type, ios } from '@/theme';
import { useSession } from '@/store/session';
import { api, HwSession } from '@/lib/api';
import { HomeworkView } from '@/features/homework/HomeworkView';
import { Glass, GlassBackground } from '@/components/Glass';

/** 홈워크: orunhomework.com as an app-in-app, signed in with the student's linked code. */
export default function HomeworkTab() {
  const { colors } = useTheme(); const { role, student, cred } = useSession();
  const [session, setSession] = useState<HwSession | null | undefined>(undefined); const [err, setErr] = useState<string | null>(null);
  const load = () => { setErr(null); api.homeworkSession(cred()).then((r) => setSession(r.session)).catch((e) => { setErr(e?.message ?? '연결 실패'); setSession(null); }); };
  useEffect(() => { load(); }, [role, student?.code]);
  if (session === undefined) return <GlassBackground><View style={styles.loading}><Glass radius={22} border><View style={styles.loadingCard}><ActivityIndicator color={colors.primary} /><Text accessibilityLiveRegion="polite" style={[type.subhead, { color: colors.text }]}>홈워크에 연결하는 중…</Text></View></Glass></View></GlassBackground>;
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {err && <Pressable accessibilityRole="button" accessibilityLabel="학생 정보 확인 다시 시도" onPress={load} style={({ pressed }) => [styles.retry, { opacity: pressed ? 0.76 : 1 }]}>
        <Ionicons name="alert-circle-outline" size={21} color={ios.orange} />
        <View style={{ flex: 1 }}><Text style={[type.footnote, { fontWeight: '600', color: colors.text }]}>학생 정보를 확인하지 못했어요</Text><Text style={[type.caption, { color: colors.textMuted, marginTop: 2 }]}>{err} · 홈워크에서 직접 로그인할 수 있어요.</Text></View>
        <Text style={[type.footnote, { color: colors.primary, fontWeight: '600' }]}>다시 시도</Text>
      </Pressable>}
      <HomeworkView session={session} />
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 22 },
  loadingCard: { paddingHorizontal: 24, paddingVertical: 21, flexDirection: 'row', alignItems: 'center', gap: 13 },
  retry: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 16, paddingVertical: 10, minHeight: 48, backgroundColor: '#FFF9EB', borderBottomWidth: 1, borderBottomColor: '#EADDCA' },
});
