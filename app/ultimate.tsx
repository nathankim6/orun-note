import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme, type, ios } from '@/theme';
import { useSession } from '@/store/session';
import { ULTIMATE_TABS, UltimateTab, isUltimateTab, ultimatePath } from '@/features/ultimate/config';
import { UltimateView } from '@/features/ultimate/UltimateView';
import type { BridgeMessage } from '@/features/ultimate/bridge';

const LEVEL_KEY = 'ultimate.level';

/** 옳은보카 얼티밋: 연습 · 시험 · 전자책 — orunvoca's /ultimate pages inside the app. */
export default function UltimateRoute() {
  const { colors } = useTheme(); const insets = useSafeAreaInsets(); const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const role = useSession((s) => s.role); const student = useSession((s) => s.student);
  const [tab, setTab] = useState<UltimateTab>(isUltimateTab(params.tab) ? params.tab : 'practice');
  const [level, setLevel] = useState<number | null>(null); const [name, setName] = useState<string | null>(null);
  useEffect(() => { AsyncStorage.getItem(LEVEL_KEY).then((v) => { const n = Number(v); if (n >= 1 && n <= 7) setLevel(n); }).catch(() => {}); }, []);
  const onState = useCallback((m: BridgeMessage) => {
    setName(m.loggedIn ? m.name : null);
    if (m.level && m.level !== level) { setLevel(m.level); AsyncStorage.setItem(LEVEL_KEY, String(m.level)).catch(() => {}); }
  }, [level]);
  // The web login is tied to this app account: another account on the same tablet starts signed out.
  const account = student?.id ? `s:${student.id}` : role ?? 'none';
  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)'));
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={close} hitSlop={8} style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}><Ionicons name="chevron-back" size={24} color={ios.blue} /><Text style={[type.body, { color: ios.blue }]}>내 교재</Text></Pressable>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={[type.h3, { color: colors.text }]}>옳은보카 얼티밋</Text>
          {name ? <Text numberOfLines={1} style={[type.caption, { color: colors.textMuted }]}>{name}</Text> : null}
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
        <UltimateView path={ultimatePath(tab, level)} account={account} onState={onState} />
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
});
