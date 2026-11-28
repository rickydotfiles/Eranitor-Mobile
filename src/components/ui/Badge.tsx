import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { Icon, type IconName } from '../Icon';
import { AppText } from './AppText';

export type BadgeTone = 'danger' | 'warning' | 'info' | 'purple' | 'success' | 'muted' | 'dark' | 'blue';

const toneMap: Record<BadgeTone, { background: string; text: string }> = {
  danger: { background: '#F9DEDC', text: colors.signal.overdue },
  warning: { background: '#FFE9D2', text: colors.signal.today },
  info: { background: '#DCEBFA', text: colors.signal.info },
  purple: { background: '#EDE7F6', text: colors.signal.difficulty },
  success: { background: '#DFF0E0', text: colors.signal.done },
  muted: { background: colors.surfaceContainerHigh, text: colors.textMuted },
  dark: { background: colors.primary, text: colors.onPrimary },
  blue: { background: colors.secondaryContainer, text: colors.primary },
};

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'muted', icon, style }: BadgeProps) {
  const palette = toneMap[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.background }, style]}>
      {icon ? <Icon name={icon} size={12} color={palette.text} /> : null}
      <AppText variant="labelSmall" color={palette.text} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
});
