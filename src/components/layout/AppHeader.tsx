import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '../../theme/tokens';
import { fontFamily } from '../../theme/typography';
import { IconButton } from '../ui/IconButton';
import { AppText } from '../ui/AppText';

interface AppHeaderProps {
  onMenu?: () => void;
  onBack?: () => void;
  right?: React.ReactNode;
  variant?: 'app' | 'auth' | 'plain';
  menuLabel?: string;
  backLabel?: string;
  compact?: boolean;
}

export function AppHeader({
  onMenu,
  onBack,
  right,
  variant = 'app',
  menuLabel = 'Abrir menu',
  backLabel = 'Voltar',
  compact = false,
}: AppHeaderProps) {
  const leftAction = onBack ? (
    <IconButton name="arrowLeft" accessibilityLabel={backLabel} onPress={onBack} />
  ) : onMenu ? (
    <IconButton name="menu" accessibilityLabel={menuLabel} onPress={onMenu} />
  ) : (
    <View style={styles.slot} />
  );

  return (
    <View style={[styles.container, compact && styles.compact]}>
      {variant === 'auth' ? (
        <View style={styles.authRow}>
          <AppText
            accessibilityRole="header"
            style={styles.authWordmark}
            color={colors.primary}
            numberOfLines={1}
          >
            ERANITOR
          </AppText>
          {right ?? null}
        </View>
      ) : (
        <View style={styles.appRow}>
          <View style={styles.side}>{leftAction}</View>
          <View style={styles.center} pointerEvents="none">
            <AppText
              accessibilityRole="header"
              style={styles.wordmark}
              color={colors.primary}
              numberOfLines={1}
            >
              ERANITOR
            </AppText>
          </View>
          <View style={[styles.side, styles.sideRight]}>{right ?? null}</View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: 64,
    justifyContent: 'center',
  },
  compact: {
    minHeight: 52,
    paddingVertical: spacing.xs,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
  },
  authRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  side: {
    minWidth: 56,
    alignItems: 'flex-start',
    justifyContent: 'center',
    zIndex: 1,
  },
  sideRight: {
    marginLeft: 'auto',
    minWidth: 56,
    alignItems: 'flex-end',
  },
  center: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slot: {
    width: 44,
    height: 44,
  },
  wordmark: {
    fontFamily: fontFamily.bold,
    fontSize: 23,
    letterSpacing: 2.2,
  },
  authWordmark: {
    fontFamily: fontFamily.bold,
    fontSize: 26,
    letterSpacing: 2.4,
  },
});
