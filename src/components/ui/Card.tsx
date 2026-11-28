import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';

export type CardVariant = 'cream' | 'dark' | 'surface' | 'outlined' | 'plain';

interface CardProps {
  children: React.ReactNode;
  variant?: CardVariant;
  padding?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function Card({
  children,
  variant = 'cream',
  padding = spacing.lg,
  borderRadius = radius.xl,
  style,
  onPress,
  accessibilityLabel,
}: CardProps) {
  const palette = getPalette(variant);
  const baseStyle: ViewStyle = {
    backgroundColor: palette.background,
    borderColor: palette.border,
    borderWidth: palette.borderWidth,
    borderRadius,
    padding,
  };

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
        style={({ pressed }) => [baseStyle, pressed && { opacity: 0.9 }, style]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={[baseStyle, style]}>{children}</View>;
}

function getPalette(variant: CardVariant): {
  background: string;
  border: string;
  borderWidth: number;
} {
  switch (variant) {
    case 'dark':
      return { background: colors.primary, border: colors.primary, borderWidth: 0 };
    case 'surface':
      return { background: colors.surfaceContainer, border: colors.surfaceContainer, borderWidth: 0 };
    case 'outlined':
      return { background: colors.surface, border: colors.primary, borderWidth: 1.5 };
    case 'plain':
      return { background: 'transparent', border: 'transparent', borderWidth: 0 };
    case 'cream':
    default:
      return { background: colors.surface, border: colors.primary, borderWidth: 1.5 };
  }
}

export const cardStyles = StyleSheet.create({
  darkHeader: {
    backgroundColor: colors.primary,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
});
