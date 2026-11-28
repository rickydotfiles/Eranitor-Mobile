import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { MonthSelector } from '../components/MonthSelector';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { useDesempenho, useMaterias } from '../hooks/queries';
import { formatMonthYear } from '../lib/dates';
import { formatNumber, ratio } from '../lib/numbers';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

export function StudyTotalScreen() {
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
  const totalPercent = ratio(totalConcluded, totalGoal);

  const sorted = [...rows].sort((a, b) => {
    const pa = ratio(a.horasConcluidas, a.horasMeta);
    const pb = ratio(b.horasConcluidas, b.horasMeta);
    return pb - pa;
  });

  const header = <AppHeader onBack={() => navigation.goBack()} backLabel="Voltar" />;
  const loading = desempenho.isLoading && !desempenho.data;

  return (
    <Screen
      header={header}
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
      <View style={styles.heading}>
        <AppText variant="headlineSmall">Tempo de estudo total</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          Horas concluídas e metas por matéria em {formatMonthYear(period.mes, period.ano)}.
        </AppText>
      </View>

      <MonthSelector mes={period.mes} ano={period.ano} onChange={setPeriod} />

      {loading ? (
        <View style={styles.skeletons}>
          <Skeleton height={170} borderRadius={radius.xl} />
          <Skeleton height={120} borderRadius={radius.xl} />
          <Skeleton height={120} borderRadius={radius.xl} />
        </View>
      ) : desempenho.isError ? (
        <ErrorState
          message="Não foi possível carregar o desempenho deste mês."
          onRetry={() => void desempenho.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon="timer"
          title="Sem horas neste mês"
          message="Registre tempo de estudo ou defina metas por matéria para acompanhar o total."
          actionLabel="Registrar estudo"
          onAction={() => navigation.navigate('StudyTime')}
        />
      ) : (
        <>
          <View style={styles.totalCard}>
            <View style={styles.totalHeader}>
              <AppText variant="titleMedium" color={colors.onPrimary} style={styles.totalTitle}>
                Tempo de Estudo Total
              </AppText>
              <AppText variant="labelSmall" color={colors.secondary} style={styles.totalHoursLabel}>
                {formatNumber(totalConcluded, totalConcluded % 1 === 0 ? 0 : 1)}/
                {formatNumber(totalGoal, totalGoal % 1 === 0 ? 0 : 1)}
                {'\n'}Horas
              </AppText>
            </View>
            <AppText style={styles.totalPercent}>{Math.round(totalPercent)}%</AppText>
            <ProgressBar
              value={totalPercent}
              height={20}
              color={colors.secondary}
              trackColor={colors.primaryContainer}
              accessibilityLabel={`${Math.round(totalPercent)}% da meta total`}
            />
          </View>

          {sorted.map((row) => {
            const percent = ratio(row.horasConcluidas, row.horasMeta);
            const name = subjectMap.get(row.materiaId) ?? `Matéria ${row.materiaId}`;
            return (
              <Pressable
                key={`${row.materiaId}-${row.mes}-${row.ano}`}
                style={({ pressed }) => [styles.subjectCard, pressed && { opacity: 0.88 }]}
                accessibilityRole="button"
                accessibilityLabel={`${name}: ${Math.round(percent)}%`}
                onPress={() =>
                  navigation.navigate('SubjectDetail', { subjectId: row.materiaId, nome: name })
                }
              >
                <View style={styles.subjectHeader}>
                  <AppText variant="titleSmall" color={colors.onPrimary} numberOfLines={1} style={styles.subjectName}>
                    {name}
                  </AppText>
                  <AppText variant="labelSmall" color={colors.secondary} style={styles.subjectHours}>
                    {formatNumber(row.horasConcluidas, row.horasConcluidas % 1 === 0 ? 0 : 1)}/
                    {formatNumber(row.horasMeta, row.horasMeta % 1 === 0 ? 0 : 1)}
                    {'\n'}Horas
                  </AppText>
                </View>
                <AppText style={styles.subjectPercent}>{Math.round(percent)}%</AppText>
                <ProgressBar
                  value={percent}
                  height={16}
                  color={colors.secondary}
                  trackColor={colors.primaryContainer}
                  accessibilityLabel={`${name}: ${Math.round(percent)}% da meta`}
                />
                {row.horasMeta <= 0 ? (
                  <AppText variant="bodySmall" color={colors.secondary} style={styles.noGoal}>
                    Sem meta definida para este mês.
                  </AppText>
                ) : null}
              </Pressable>
            );
          })}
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
  heading: {
    gap: 3,
  },
  skeletons: {
    gap: spacing.md,
  },
  totalCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.xs,
  },
  totalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  totalTitle: {
    flex: 1,
    fontFamily: fontFamily.bold,
  },
  totalHoursLabel: {
    textAlign: 'right',
  },
  totalPercent: {
    fontFamily: fontFamily.bold,
    fontSize: 44,
    lineHeight: 52,
    color: colors.onPrimary,
    letterSpacing: -0.6,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  subjectCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.xs,
  },
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  subjectName: {
    flex: 1,
    fontFamily: fontFamily.bold,
  },
  subjectHours: {
    textAlign: 'right',
  },
  subjectPercent: {
    fontFamily: fontFamily.bold,
    fontSize: 38,
    lineHeight: 44,
    color: colors.onPrimary,
    letterSpacing: -0.5,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  noGoal: {
    marginTop: spacing.xs,
  },
});
