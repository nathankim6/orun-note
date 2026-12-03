import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, type, ios, useContentSize } from '@/theme';

export const useMargin = () => { const { width } = useContentSize(); return width >= 1100 ? 40 : width >= 700 ? 28 : 16; };

/**
 * iOS large-title header: optional "‹ 뒤로", 34 pt bold title (left), subtitle below, bar buttons on the right.
 * `children` render under the title (e.g. a search field).
 */
export function PageHeader({ title, right, back, subtitle, children, contentMaxWidth }: { title: string; right?: React.ReactNode; back?: boolean; subtitle?: string; logo?: boolean; children?: React.ReactNode; /** center the header like the content column below it */ contentMaxWidth?: number }) {
  const { colors } = useTheme(); const insets = useSafeAreaInsets(); const router = useRouter(); const { width } = useContentSize(); const m = useMargin(); const narrow = width < 560;
  const stackActions = !!right && width < 430;
  return (
    <View style={{ paddingTop: (width >= 1000 ? 0 : insets.top) + (narrow ? 12 : 25), paddingHorizontal: m, paddingBottom: narrow ? 12 : 18 }}>
      <View style={contentMaxWidth ? { width: '100%', maxWidth: contentMaxWidth, alignSelf: 'center' } : null}>
      {back && (
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))} hitSlop={8} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', marginLeft: -8, height: 40, opacity: pressed ? 0.4 : 1 })}>
          <Ionicons name="chevron-back" size={26} color={ios.blue} /><Text style={[type.body, { fontSize: 17, color: ios.blue }]}>뒤로</Text>
        </Pressable>
      )}
      <View style={{ flexDirection: stackActions ? 'column' : 'row', alignItems: stackActions ? 'stretch' : 'center', justifyContent: 'space-between', gap: stackActions ? 7 : 12, minHeight: 44 }}>
        <View style={{ flex: stackActions ? undefined : 1, minWidth: 0 }}>
          <Text accessibilityRole="header" numberOfLines={1} style={[type.largeTitle, { color: colors.text }, narrow && { fontSize: 30, lineHeight: 38 }]}>{title}</Text>
          {subtitle ? <Text numberOfLines={2} style={[type.footnote, { color: colors.textMuted, marginTop: 3 }]}>{subtitle}</Text> : null}
        </View>
        {right ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>{right}</View> : null}
      </View>
      {children}
      </View>
    </View>
  );
}
