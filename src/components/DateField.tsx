import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatLongDate, monthOfISO, todayISO } from '../lib/dates';
import { colors, spacing } from '../theme/tokens';
import { Calendar } from './Calendar';
import { Icon } from './Icon';
import { AppModal } from './ui/AppModal';
import { AppText } from './ui/AppText';
import { Button } from './ui/Button';

interface DateFieldProps {
  label: string;
  value?: string | null;
  onChange: (iso: string) => void;
  helper?: string;
  error?: string | null;
  required?: boolean;
  placeholder?: string;
}

export function DateField({
  label,
  value,
  onChange,
  helper,
  error,
  required,
  placeholder = 'Selecionar data',
}: DateFieldProps) {
  const initial = value || todayISO();
  const [visible, setVisible] = useState(false);
  const [draft, setDraft] = useState(initial);
  const [cursor, setCursor] = useState(monthOfISO(initial));

  const open = () => {
    const next = value || todayISO();
    setDraft(next);
    setCursor(monthOfISO(next));
    setVisible(true);
  };

  const shiftMonth = (delta: number) => {
    setCursor((current) => {
      const date = new Date(current.ano, current.mes - 1 + delta, 1);
      return { mes: date.getMonth() + 1, ano: date.getFullYear() };
    });
  };

  return (
    <View style={styles.wrapper}>
      <AppText variant="titleMedium" color={colors.primary} style={styles.label}>
        {label}
        {required ? <AppText color={colors.error}> *</AppText> : null}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatLongDate(value) : placeholder}`}
        onPress={open}
        style={({ pressed }) => [
          styles.field,
          {
            borderBottomColor: error ? colors.error : colors.outline,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <AppText
          variant="bodyLarge"
          color={value ? colors.primary : colors.textSubtle}
          style={styles.value}
        >
          {value ? formatLongDate(value) : placeholder}
        </AppText>
        <Icon name="calendar" size={20} color={colors.primary} />
      </Pressable>
      {error ? (
        <AppText variant="bodySmall" color={colors.error} style={styles.helper}>
          {error}
        </AppText>
      ) : helper ? (
        <AppText variant="bodySmall" color={colors.textMuted} style={styles.helper}>
          {helper}
        </AppText>
      ) : null}

      <AppModal
        visible={visible}
        onClose={() => setVisible(false)}
        title="Escolher data"
        footer={
          <>
            <Button title="Cancelar" variant="ghost" size="sm" onPress={() => setVisible(false)} />
            <Button
              title="Confirmar"
              size="sm"
              disabled={!draft}
              onPress={() => {
                onChange(draft);
                setVisible(false);
              }}
            />
          </>
        }
      >
        <Calendar
          year={cursor.ano}
          month={cursor.mes}
          start={draft}
          onSelectDay={setDraft}
          onPrevMonth={() => shiftMonth(-1)}
          onNextMonth={() => shiftMonth(1)}
        />
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: spacing.sm,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    borderBottomWidth: 1,
  },
  value: {
    flex: 1,
  },
  helper: {
    marginTop: 6,
    marginLeft: 2,
  },
});
