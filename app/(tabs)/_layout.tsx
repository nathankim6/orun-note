import { StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon, TabIconName } from '@/components/TabIcons';
import { frostedStyle } from '@/components/Glass';
import { useLayout, ios, fontFamily, glass } from '@/theme';
import { useSession } from '@/store/session';

export default function TabsLayout() {
  const { isTablet } = useLayout();
  const role = useSession((s) => s.role);
  const insets = useSafeAreaInsets();
  const icon = (name: TabIconName) => ({ focused }: { focused: boolean }) => <TabIcon name={name} focused={focused} size={isTablet ? 25 : 23} />;
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarPosition: isTablet ? 'left' : 'bottom',
      tabBarVariant: isTablet ? 'material' : 'uikit',
      tabBarLabelPosition: 'below-icon',
      tabBarActiveTintColor: ios.blue,
      tabBarInactiveTintColor: ios.secondaryLabel,
      tabBarActiveBackgroundColor: '#E1E9FC',
      tabBarLabelStyle: styles.label,
      tabBarStyle: isTablet
        ? [styles.rail, frostedStyle, { paddingTop: insets.top + 24 }]
        : [styles.dock, frostedStyle, { height: 64 + insets.bottom }],
      tabBarItemStyle: isTablet ? styles.railItem : styles.dockItem,
      sceneStyle: { backgroundColor: ios.groupedBg },
    }}>
      <Tabs.Screen name="index" options={{ title: '내 교재', tabBarIcon: icon('library') }} />
      <Tabs.Screen name="homework" options={{ title: '홈워크', tabBarIcon: icon('homework') }} />
      <Tabs.Screen name="admin" options={{ title: '관리자', tabBarIcon: icon('admin'), href: role === 'admin' ? undefined : null }} />
      <Tabs.Screen name="settings" options={{ title: '설정', tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 11, lineHeight: 15, fontWeight: '600', fontFamily, letterSpacing: -0.15 },
  rail: {
    width: 96, backgroundColor: glass.navigation, borderRightColor: glass.edge, borderRightWidth: 1, borderTopWidth: 0,
  },
  dock: {
    paddingTop: 3, paddingHorizontal: 4, borderTopColor: glass.edge, borderTopWidth: 1, backgroundColor: glass.navigation,
  },
  railItem: { minHeight: 64, borderRadius: 18, marginHorizontal: 4, marginVertical: 4, paddingHorizontal: 0 },
  dockItem: { marginHorizontal: 3, marginVertical: 2, borderRadius: 15, overflow: 'hidden' },
});
