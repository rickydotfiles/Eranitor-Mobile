import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { formatMonthYear } from '../lib/dates';
import { colors, radius, spacing } from '../theme/tokens';
import { IconButton } from './ui/IconButton';
import { AppText } from './ui/AppText';

interface MonthSelectorProps {
  mes: number;
  ano: number;
  onChange: (value: { mes: number; ano: number }) => void;
  style?: StyleProp<ViewStyle>;
}

export function MonthSelector({ mes, ano, onChange, style }: MonthSelectorProps) {
  const shift = (delta: number) => {
    const date = new Date(ano, mes - 1 + delta, 1);
    onChange({ mes: date.getMonth() + 1, ano: date.getFullYear() });
  };

  return (
    <View style={[styles.container, style]}>
      <IconButton
        name="chevronLeft"
        accessibilityLabel="Mês anterior"
        size={18}
        onPress={() => shift(-1)}
      />
      <View style={styles.labelWrap}>
        <AppText variant="titleMedium" align="center">
          {formatMonthYear(mes, ano)}
        </AppText>
      </View>
      <IconButton
        name="chevronRight"
        accessibilityLabel="Próximo mês"
        size={18}
        onPress={() => shift(1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xs,
    minHeight: 48,
  },
  labelWrap: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
});
