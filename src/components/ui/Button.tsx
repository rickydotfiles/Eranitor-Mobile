import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { Icon, type IconName } from '../Icon';
import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'outline' | 'tonal' | 'soft' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

const heights: Record<ButtonSize, number> = { sm: 40, md: 48, lg: 56 };
const paddings: Record<ButtonSize, number> = { sm: spacing.lg, md: spacing.xxl, lg: spacing.xxl };
const textSize: Record<ButtonSize, number> = { sm: 13, md: 15, lg: 16 };

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'left',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityLabel,
  testID,
}: ButtonProps) {
  const palette = getPalette(variant);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height: heights[size],
          paddingHorizontal: paddings[size],
          backgroundColor: palette.background,
          borderColor: palette.border,
          borderWidth: palette.border === 'transparent' ? 0 : 1.5,
          opacity: isDisabled ? 0.45 : pressed ? 0.82 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' ? <Icon name={icon} size={18} color={palette.text} /> : null}
          <AppText
            variant="labelLarge"
            color={palette.text}
            style={{ fontSize: textSize[size], lineHeight: textSize[size] + 6 }}
            numberOfLines={1}
          >
            {title}
          </AppText>
          {icon && iconPosition === 'right' ? <Icon name={icon} size={18} color={palette.text} /> : null}
        </View>
      )}
    </Pressable>
  );
}

function getPalette(variant: ButtonVariant): { background: string; text: string; border: string } {
  switch (variant) {
    case 'outline':
      return { background: 'transparent', text: colors.primary, border: colors.primary };
    case 'tonal':
      return { background: colors.secondary, text: colors.onSecondary, border: 'transparent' };
    case 'soft':
      return { background: colors.secondaryContainer, text: colors.primary, border: 'transparent' };
    case 'ghost':
      return { background: 'transparent', text: colors.primary, border: 'transparent' };
    case 'danger':
      return { background: colors.error, text: colors.onError, border: 'transparent' };
    case 'primary':
    default:
      return { background: colors.primary, text: colors.onPrimary, border: 'transparent' };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
