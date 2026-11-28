import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, spacing } from '../../theme/tokens';

interface DividerProps {
  style?: StyleProp<ViewStyle>;
  color?: string;
  inset?: number;
}

export function Divider({ style, color = colors.outlineVariant, inset = 0 }: DividerProps) {
  return <View style={[styles.line, { backgroundColor: color, marginHorizontal: inset }, style]} />;
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
    marginVertical: spacing.sm,
  },
});
