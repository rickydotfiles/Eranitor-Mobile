import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Icon } from '../components/Icon';
import { MonthSelector } from '../components/MonthSelector';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Card } from '../components/ui/Card';
import { DonutChart } from '../components/ui/DonutChart';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { useDesempenho, useMaterias } from '../hooks/queries';
import { formatMonthYear } from '../lib/dates';
import { ratio } from '../lib/numbers';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const DONUT_COLORS = ['#95C5EB', '#C6C0BB', '#4E6A8A', '#E0D5C7', '#6F8FB0', '#A8C8E4'];

export function PerformanceScreen() {
  const navigation = useNavigation<Nav>();
  const now = new Date();
  const [period, setPeriod] = useState({ mes: now.getMonth() + 1, ano: now.getFullYear() });

  const desempenho = useDesempenho(period.mes, period.ano);
  const materias = useMaterias();

  const subjectMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const subject of materias.data ?? []) map.set(subject.idMateria, subject.nome);
    return map;
  }, [materias.data]);

  const rows = desempenho.data ?? [];
  const totalConcluded = rows.reduce((acc, row) => acc + row.horasConcluidas, 0);
  const totalGoal = rows.reduce((acc, row) => acc + row.horasMeta, 0);
  const percent = ratio(totalConcluded, totalGoal);

  const segments = rows
    .filter((row) => row.horasConcluidas > 0)
    .slice(0, 6)
    .map((row, index) => ({ value: row.horasConcluidas, color: DONUT_COLORS[index % DONUT_COLORS.length] }));

  const loading = desempenho.isLoading && !desempenho.data;

  return (
    <Screen
      header={<AppHeader onMenu={() => navigation.navigate('Menu')} />}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={desempenho.isRefetching}
          onRefresh={() => void Promise.all([desempenho.refetch(), materias.refetch()])}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <MonthSelector mes={period.mes} ano={period.ano} onChange={setPeriod} />

      {loading ? (
        <View style={styles.skeletons}>
          <Skeleton height={330} borderRadius={radius.xl} />
          <Skeleton height={300} borderRadius={radius.xl} />
        </View>
      ) : desempenho.isError ? (
        <ErrorState
          message="Não foi possível carregar o desempenho."
          onRetry={() => void desempenho.refetch()}
        />
      ) : (
        <>
          <Card variant="dark" padding={spacing.xl} style={styles.chartCard}>
            <AppText style={styles.chartTitle} color={colors.onPrimary} align="center">
              DESEMPENHO
            </AppText>
            <View style={styles.donutArea}>
              <View style={styles.hLineLeft} />
              <View style={styles.hLineRight} />
              <DonutChart
                segments={segments}
                size={208}
                thickness={38}
                trackColor="#060A10"
                accessibilityLabel={`${Math.round(percent)}% da meta mensal`}
              />
            </View>
            <AppText variant="bodySmall" color={colors.secondary} align="center">
              {Math.round(percent)}% da meta de {formatMonthYear(period.mes, period.ano)}
            </AppText>
          </Card>

          {rows.length === 0 ? (
            <EmptyState
              icon="star"
              title="Sem desempenho neste mês"
              message="Registre tempo de estudo para começar a acompanhar suas horas."
              actionLabel="Registrar estudo"
              onAction={() => navigation.navigate('StudyTime')}
            />
          ) : (
            <Card variant="dark" padding={spacing.md}>
              <View style={styles.listContainer}>
                {rows.map((row, index) => {
                  const name = subjectMap.get(row.materiaId) ?? `Matéria ${row.materiaId}`;
                  const rowPercent = ratio(row.horasConcluidas, row.horasMeta);
                  return (
                    <Pressable
                      key={`${row.materiaId}-${index}`}
                      accessibilityRole="button"
                      accessibilityLabel={`${name}, ${Math.round(rowPercent)}%`}
                      onPress={() =>
                        navigation.navigate('SubjectDetail', { subjectId: row.materiaId, nome: name })
                      }
                      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
                    >
                      <View style={styles.rowIcon}>
                        <Icon name="star" size={12} color={colors.primary} filled />
                      </View>
                      <AppText variant="titleSmall" numberOfLines={1} style={styles.rowName}>
                        {name}
                      </AppText>
                      <AppText variant="labelMedium" color={colors.primary}>
                        {Math.round(rowPercent)}%
                      </AppText>
                      <Icon name="chevronRight" size={15} color={colors.primary} />
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.lg,
  },
  skeletons: {
    gap: spacing.md,
  },
  chartCard: {
    gap: spacing.sm,
  },
  chartTitle: {
    fontFamily: fontFamily.bold,
    fontSize: 24,
    letterSpacing: 1.2,
  },
  donutArea: {
    height: 232,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hLineLeft: {
    position: 'absolute',
    left: 0,
    top: '50%',
    width: 56,
    height: 1,
    backgroundColor: colors.onPrimary,
  },
  hLineRight: {
    position: 'absolute',
    right: 0,
    top: '50%',
    width: 56,
    height: 1,
    backgroundColor: colors.onPrimary,
  },
  listContainer: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  rowName: {
    flex: 1,
  },
  rowIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
