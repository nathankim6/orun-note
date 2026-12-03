import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { glass, ios } from '@/theme';

// Native surfaces keep their tint without a live blur behind the PDF renderer.
export const frostedStyle = Platform.OS === 'web' ? {
  backdropFilter: 'var(--orun-frost, blur(18px) saturate(127%))',
  WebkitBackdropFilter: 'var(--orun-frost, blur(18px) saturate(127%))',
} as ViewStyle : undefined;

export function GlassBackground({ children }: { children?: React.ReactNode }) {
  return (
    <View style={styles.canvas}>
      <LinearGradient pointerEvents="none" colors={glass.bgGradient} start={{ x: 0.05, y: 0 }} end={{ x: 1, y: 0.88 }} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

export function Glass({ children, style, radius = 20, padded, border = false }: { children?: React.ReactNode; style?: StyleProp<ViewStyle>; intensity?: number; radius?: number; padded?: boolean; border?: boolean }) {
  return (
    <View style={[styles.panel, frostedStyle, { borderRadius: radius }, border && styles.edge, style]}>
      <View style={{ padding: padded ? 20 : 0, borderRadius: radius, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: ios.groupedBg },
  panel: { backgroundColor: glass.panel, ...glass.shadow },
  edge: { borderWidth: 1, borderColor: glass.edge },
});
