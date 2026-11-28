import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { Icon, type IconName } from '../Icon';
import { AppText } from './AppText';

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  tone?: 'default' | 'dark' | 'soft';
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Chip({
  label,
  selected = false,
  onPress,
  icon,
  tone = 'default',
  size = 'md',
  style,
  accessibilityLabel,
}: ChipProps) {
  const palette = getPalette(tone, selected);
  const content = (
    <View style={styles.content}>
      {icon ? <Icon name={icon} size={size === 'sm' ? 14 : 16} color={palette.text} /> : null}
      <AppText variant={size === 'sm' ? 'labelMedium' : 'labelLarge'} color={palette.text}>
        {label}
      </AppText>
    </View>
  );

  const base: ViewStyle = {
    backgroundColor: palette.background,
    borderColor: palette.border,
    borderWidth: palette.borderWidth,
    borderRadius: radius.full,
    paddingHorizontal: size === 'sm' ? spacing.md : spacing.lg,
    height: size === 'sm' ? 30 : 38,
    justifyContent: 'center',
  };

  if (!onPress) return <View style={[base, style]}>{content}</View>;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [base, pressed && { opacity: 0.75 }, style]}
    >
      {content}
    </Pressable>
  );
}

function getPalette(tone: 'default' | 'dark' | 'soft', selected: boolean) {
  if (tone === 'dark') {
    return { background: colors.primary, text: colors.onPrimary, border: colors.primary, borderWidth: 0 };
  }
  if (tone === 'soft') {
    return {
      background: selected ? colors.secondary : colors.secondaryContainer,
      text: colors.primary,
      border: 'transparent',
      borderWidth: 0,
    };
  }
  if (selected) {
    return { background: colors.primary, text: colors.onPrimary, border: colors.primary, borderWidth: 0 };
  }
  return { background: 'transparent', text: colors.primary, border: colors.outline, borderWidth: 1 };
}

const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
