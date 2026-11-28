import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { buildMonthWeeks, capitalize, formatMonthYear, isDateInRange } from '../lib/dates';
import { colors, radius, spacing } from '../theme/tokens';
import { AppText } from './ui/AppText';
import { IconButton } from './ui/IconButton';

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

interface CalendarProps {
  year: number;
  month: number;
  start?: string | null;
  end?: string | null;
  onSelectDay?: (iso: string) => void;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  showHeader?: boolean;
  markedDates?: Record<string, boolean>;
  showToday?: boolean;
}

export function Calendar({
  year,
  month,
  start,
  end,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  showHeader = true,
  markedDates,
  showToday = true,
}: CalendarProps) {
  const weeks = buildMonthWeeks(year, month);

  return (
    <View style={styles.container}>
      {showHeader ? (
        <View style={styles.header}>
          <AppText variant="titleMedium" color={colors.primary}>
            {formatMonthYear(month, year)}
          </AppText>
          {onPrevMonth || onNextMonth ? (
            <View style={styles.nav}>
              <IconButton
                name="chevronLeft"
                accessibilityLabel="Mês anterior"
                size={18}
                onPress={onPrevMonth}
                disabled={!onPrevMonth}
              />
              <IconButton
                name="chevronRight"
                accessibilityLabel="Próximo mês"
                size={18}
                onPress={onNextMonth}
                disabled={!onNextMonth}
              />
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.weekRow}>
        {WEEKDAYS.map((day, index) => (
          <View key={`${day}-${index}`} style={styles.weekdayCell}>
            <AppText variant="labelMedium" color={colors.textMuted} align="center">
              {day}
            </AppText>
          </View>
        ))}
      </View>

      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.weekRow}>
          {week.map((cell, dayIndex) => {
            if (!cell) return <View key={`empty-${dayIndex}`} style={styles.cell} />;
            const isStart = Boolean(start) && cell.iso === start;
            const isEnd = Boolean(end) && cell.iso === end;
            const inRange = Boolean(start && end) && isDateInRange(cell.iso, start, end);
            const endpoint = isStart || isEnd;
            const showTodayRing = showToday && cell.isToday && !endpoint;
            const marked = markedDates?.[cell.iso];

            return (
              <Pressable
                key={cell.iso}
                accessibilityRole="button"
                accessibilityLabel={`${cell.day} de ${capitalize(
                  formatMonthYear(month, year).split(' de ')[0],
                )}`}
                accessibilityState={{ selected: endpoint }}
                onPress={onSelectDay ? () => onSelectDay(cell.iso) : undefined}
                style={[
                  styles.cell,
                  inRange && !endpoint ? styles.inRange : null,
                  isStart && end ? styles.rangeStart : null,
                  isEnd && start && start !== end ? styles.rangeEnd : null,
                ]}
              >
                <View
                  style={[
                    styles.dayCircle,
                    endpoint && styles.endpoint,
                    showTodayRing && styles.todayRing,
                  ]}
                >
                  <AppText
                    variant="bodyMedium"
                    color={endpoint ? colors.onPrimary : colors.primary}
                    align="center"
                  >
                    {cell.day}
                  </AppText>
                  {marked ? <View style={styles.dot} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    paddingLeft: spacing.sm,
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekdayCell: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  cell: {
    width: '14.2857%',
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inRange: {
    backgroundColor: colors.secondary,
  },
  rangeStart: {
    borderTopLeftRadius: radius.full,
    borderBottomLeftRadius: radius.full,
  },
  rangeEnd: {
    borderTopRightRadius: radius.full,
    borderBottomRightRadius: radius.full,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endpoint: {
    backgroundColor: colors.primary,
  },
  todayRing: {
    borderWidth: 1.2,
    borderColor: colors.primary,
  },
  dot: {
    position: 'absolute',
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
});
