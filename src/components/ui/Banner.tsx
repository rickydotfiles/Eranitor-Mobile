import React from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { Icon, type IconName } from '../Icon';
import { AppText } from './AppText';

export type BannerTone = 'info' | 'error' | 'success' | 'warning' | 'neutral';

const toneMap: Record<BannerTone, { background: string; border: string; icon: string; iconName: IconName }> = {
  info: { background: '#E8F1FA', border: '#B7D5EE', icon: colors.signal.info, iconName: 'info' },
  error: { background: '#FCEBEA', border: '#F2C4C1', icon: colors.signal.overdue, iconName: 'alert' },
  success: { background: '#E7F4E8', border: '#BFE0C2', icon: colors.signal.done, iconName: 'check' },
  warning: { background: '#FFF2E3', border: '#F3D2AC', icon: colors.signal.today, iconName: 'alert' },
  neutral: { background: colors.surfaceContainerHigh, border: colors.outlineVariant, icon: colors.primary, iconName: 'bulb' },
};

interface BannerProps {
  message: string;
  tone?: BannerTone;
  icon?: IconName;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Banner({
  message,
  tone = 'neutral',
  icon,
  actionLabel,
  onAction,
  onClose,
  style,
}: BannerProps) {
  const palette = toneMap[tone];
  return (
    <View style={[styles.container, { backgroundColor: palette.background, borderColor: palette.border }, style]}>
      <Icon name={icon ?? palette.iconName} size={18} color={palette.icon} />
      <View style={styles.textWrap}>
        <AppText variant="bodySmall" color={colors.primary} style={styles.text}>
          {message}
        </AppText>
        {actionLabel && onAction ? (
          <Pressable accessibilityRole="button" onPress={onAction} hitSlop={6}>
            <AppText variant="labelMedium" color={colors.primary} style={styles.action}>
              {actionLabel}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {onClose ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar aviso" onPress={onClose} hitSlop={8}>
          <Icon name="close" size={16} color={palette.icon} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  textWrap: {
    flex: 1,
    gap: 4,
  },
  text: {
    lineHeight: 18,
  },
  action: {
    textDecorationLine: 'underline',
  },
});
