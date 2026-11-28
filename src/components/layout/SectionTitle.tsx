import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, spacing } from '../../theme/tokens';
import { AppText } from '../ui/AppText';

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function SectionTitle({ title, subtitle, action, style }: SectionTitleProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.text}>
        <AppText variant="titleLarge" numberOfLines={1}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="bodySmall" color={colors.textMuted}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {action ?? null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  text: {
    flex: 1,
    gap: 2,
  },
});
