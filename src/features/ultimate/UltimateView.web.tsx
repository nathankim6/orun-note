import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/theme';
import type { HwSession } from '@/lib/api';
import { ultimateUrl } from './config';

/** Web / desktop preview: the homework page inline (another origin can't sign it in, so it uses the homework login inside the frame). */
export function UltimateView({ path }: { path: string; session: HwSession | null }) {
  const { colors } = useTheme(); const url = ultimateUrl(path);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, backgroundColor: 'rgba(249,249,249,0.97)', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: 'rgba(60,60,67,0.29)' }}>
        <View style={{ flex: 1 }} />
        <Pressable accessibilityRole="link" onPress={() => window.open(url, '_blank')} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Ionicons name="open-outline" size={15} color={colors.primary} /><Text style={{ color: colors.primary, fontSize: 12, fontWeight: '600' }}>새 창</Text></Pressable>
      </View>
      {React.createElement('iframe', { key: path, src: url, style: { flex: 1, border: 0, width: '100%', height: '100%', background: '#fff' }, allow: 'microphone; clipboard-write', title: '옳은보카 얼티밋' })}
    </View>
  );
}
