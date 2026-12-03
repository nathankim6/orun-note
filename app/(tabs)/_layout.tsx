import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs, usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon, TabIconName } from '@/components/TabIcons';
import { frostedStyle } from '@/components/Glass';
import { useLayout, ios, fontFamily, glass } from '@/theme';
import { useSession } from '@/store/session';

const titles: Record<string, string> = { index: '내 교재', homework: '홈워크', admin: '관리자', settings: '설정' };

export default function TabsLayout() {
  const { isTablet, width } = useLayout();
  const expanded = width >= 1000;
  const side = expanded || isTablet;
  const router = useRouter();
  const path = usePathname();
  const role = useSession((s) => s.role);
  const name = useSession((s) => s.label);
  const insets = useSafeAreaInsets();
  const routeName = path.split('/').filter(Boolean).pop();
  const section = titles[routeName || 'index'] ?? titles.index;
  const icon = (tab: TabIconName) => ({ focused }: { focused: boolean }) => <TabIcon name={tab} focused={focused} size={side ? 28 : 23} />;
  return (
    <View style={styles.shell}>
      {expanded && (
        <View style={[styles.header, frostedStyle, { paddingTop: insets.top, minHeight: 65 + insets.top }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="내 교재로 이동" onPress={() => router.navigate('/(tabs)')} style={({ pressed }) => [styles.brand, pressed && styles.pressed]}>
            <Image accessible={false} source={require('../../assets/orun-study-icon.png')} style={styles.brandImage} />
            <Text style={styles.brandName}>옳은노트</Text>
          </Pressable>
          <View style={styles.breadcrumb}>
            <Ionicons name="home-outline" size={15} color={ios.gray} />
            <Ionicons name="chevron-forward" size={12} color={ios.gray3} />
            <Text style={styles.breadcrumbText}>{section}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="계정 설정" onPress={() => router.navigate('/(tabs)/settings')} style={({ pressed }) => [styles.account, pressed && styles.pressed]}>
            <View style={styles.avatar}><Ionicons name="person-outline" size={15} color={ios.blue} /></View>
            <Text numberOfLines={1} style={styles.accountText}>{name || (role === 'admin' ? '관리자' : '학생')}</Text>
          </Pressable>
        </View>
      )}
      <Tabs screenOptions={{
        headerShown: false,
        tabBarPosition: side ? 'left' : 'bottom',
        tabBarVariant: side && !expanded ? 'material' : 'uikit',
        tabBarLabelPosition: expanded ? 'beside-icon' : 'below-icon',
        tabBarActiveTintColor: ios.blue,
        tabBarInactiveTintColor: ios.secondaryLabel,
        tabBarActiveBackgroundColor: '#E6EDE5',
        tabBarIconStyle: expanded ? styles.wideIcon : undefined,
        tabBarLabelStyle: expanded ? styles.wideLabel : styles.label,
        tabBarStyle: side
          ? [styles.rail, frostedStyle, expanded ? styles.wideRail : { paddingTop: insets.top + 22 }]
          : [styles.dock, frostedStyle, { height: 64 + insets.bottom }],
        tabBarItemStyle: expanded ? styles.wideItem : side ? styles.railItem : styles.dockItem,
        sceneStyle: { backgroundColor: ios.groupedBg },
      }}>
        <Tabs.Screen name="index" options={{ title: titles.index, tabBarIcon: icon('library') }} />
        <Tabs.Screen name="homework" options={{ title: titles.homework, tabBarIcon: icon('homework') }} />
        <Tabs.Screen name="admin" options={{ title: titles.admin, tabBarIcon: icon('admin'), href: role === 'admin' ? undefined : null }} />
        <Tabs.Screen name="settings" options={{ title: titles.settings, tabBarIcon: icon('settings') }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, backgroundColor: ios.groupedBg },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, borderBottomWidth: 1, borderBottomColor: glass.edge, backgroundColor: 'rgba(255,255,255,0.95)' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, width: 172, minHeight: 46, borderRadius: 10 },
  brandImage: { width: 37, height: 37, borderRadius: 10 },
  brandName: { fontFamily, color: ios.label, fontSize: 21, lineHeight: 28, fontWeight: '700', letterSpacing: -0.8 },
  breadcrumb: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9, marginLeft: 16 },
  breadcrumbText: { fontFamily, color: ios.secondaryLabel, fontSize: 13, fontWeight: '500' },
  account: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, minHeight: 40, maxWidth: 200, borderRadius: 14 },
  avatar: { width: 28, height: 28, borderRadius: 10, backgroundColor: '#E7EEE6', alignItems: 'center', justifyContent: 'center' },
  accountText: { flexShrink: 1, fontFamily, fontSize: 13, fontWeight: '600', color: ios.label },
  pressed: { opacity: 0.65 },
  label: { fontSize: 11, lineHeight: 15, fontWeight: '600', fontFamily, letterSpacing: -0.15 },
  wideLabel: { fontSize: 15, lineHeight: 22, fontWeight: '600', fontFamily, letterSpacing: -0.3, marginStart: 10 },
  wideIcon: { width: 32, height: 32 },
  rail: {
    width: 96, backgroundColor: glass.navigation, borderRightColor: glass.edge, borderRightWidth: 1, borderTopWidth: 0,
  },
  wideRail: { width: 212, minWidth: 212, maxWidth: 212, paddingTop: 20, paddingHorizontal: 14 },
  wideItem: { minHeight: 44, marginVertical: 3, paddingHorizontal: 3, borderRadius: 13, overflow: 'hidden' },
  dock: {
    paddingTop: 3, paddingHorizontal: 4, borderTopColor: glass.edge, borderTopWidth: 1, backgroundColor: glass.navigation,
  },
  railItem: { minHeight: 64, borderRadius: 18, marginHorizontal: 4, marginVertical: 4, paddingHorizontal: 0 },
  dockItem: { marginHorizontal: 3, marginVertical: 2, borderRadius: 15, overflow: 'hidden' },
});
