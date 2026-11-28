import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, spacing } from '../../theme/tokens';
import { Icon } from '../Icon';
import { AppText } from './AppText';
import { Button } from './Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
  title?: string;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}

export function ErrorState({
  message = 'Não foi possível carregar agora. Verifique sua conexão e tente de novo.',
  onRetry,
  title = 'Algo saiu do previsto',
  style,
  compact = false,
}: ErrorStateProps) {
  return (
    <View style={[styles.container, compact && styles.compact, style]}>
      <View style={styles.iconCircle}>
        <Icon name="alert" size={compact ? 24 : 30} color={colors.error} />
      </View>
      <AppText variant={compact ? 'titleSmall' : 'titleMedium'} align="center">
        {title}
      </AppText>
      <AppText variant="bodySmall" color={colors.textMuted} align="center" style={styles.message}>
        {message}
      </AppText>
      {onRetry ? (
        <Button title="Tentar de novo" onPress={onRetry} size="sm" style={styles.action} icon="timer" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  compact: {
    paddingVertical: spacing.lg,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.errorContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  message: {
    maxWidth: 300,
  },
  action: {
    marginTop: spacing.sm,
  },
});
