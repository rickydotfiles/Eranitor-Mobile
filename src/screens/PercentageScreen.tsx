import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { type StudyType } from '../api/types';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { BarChart } from '../components/ui/BarChart';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { useMaterias, useProgresso, useProgressoMaterias, useTarefas, useTempo } from '../hooks/queries';
import { formatNumber } from '../lib/numbers';
import { normalizeProgressMap, taskCounts } from '../lib/progress';
import type { RootStackParamList } from '../navigation/types';
import { colors, elevation, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const TYPE_ORDER: StudyType[] = ['EXERCICIO', 'VIDEO', 'APOSTILA'];

const TYPE_LABEL: Record<StudyType, string> = {
  EXERCICIO: 'Exercícios',
  VIDEO: 'Vídeos',
  APOSTILA: 'Apostilas',
};

export function PercentageScreen() {
  const navigation = useNavigation<Nav>();
  const now = new Date();
  const mes = now.getMonth() + 1;
  const ano = now.getFullYear();

  const progresso = useProgresso();
  const progressoMaterias = useProgressoMaterias();
  const tarefas = useTarefas();
  const materias = useMaterias();
  const tempo = useTempo();

  const counts = taskCounts(tarefas.data ?? []);
  const progressMap = normalizeProgressMap(progressoMaterias.data);
  const percent = progresso.data ?? 0;

  const subjects = materias.data ?? [];
  const monthRows = (tempo.data ?? []).filter((row) => row.mes === mes && row.ano === ano);

  const sections = useMemo(() => {
    return subjects
      .map((subject) => {
        const rows = monthRows.filter((row) => row.materiaId === subject.idMateria);
        const minutes = TYPE_ORDER.map((type) => ({
          type,
          minutes: rows.reduce(
            (acc, row) =>
              acc +
              (type === 'EXERCICIO'
                ? row.minutosAtividade
                : type === 'VIDEO'
                  ? row.minutosVideo
                  : row.minutosApostila),
            0,
          ),
        }));
        const total = minutes.reduce((acc, entry) => acc + entry.minutes, 0);
        return { subject, minutes, total };
      })
      .filter((entry) => entry.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [subjects, monthRows]);

  const bars = subjects.slice(0, 7).map((subject) => progressMap[subject.idMateria] ?? 0);

  const loading =
    (progresso.isLoading && !progresso.data) ||
    (materias.isLoading && !materias.data) ||
    (tempo.isLoading && !tempo.data);
  const error = progresso.isError && materias.isError && tempo.isError;

  const header = <AppHeader onMenu={() => navigation.navigate('Menu')} />;

  return (
    <Screen
      header={header}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={progresso.isRefetching || tempo.isRefetching}
          onRefresh={() =>
            void Promise.all([progresso.refetch(), progressoMaterias.refetch(), tempo.refetch(), tarefas.refetch()])
          }
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      {loading ? (
        <View style={styles.skeletons}>
          <Skeleton height={220} borderRadius={radius.xl} />
          <Skeleton height={160} borderRadius={radius.xl} />
        </View>
      ) : error ? (
        <ErrorState
          message="Não foi possível carregar seus indicadores."
          onRetry={() =>
            void Promise.all([progresso.refetch(), materias.refetch(), tempo.refetch()])
          }
        />
      ) : (
        <>
          <Card variant="dark" padding={0} style={styles.percentCard}>
            <View style={styles.percentHeader}>
              <AppText variant="titleMedium" color={colors.onPrimary}>
                Porcentagem
              </AppText>
            </View>
            <View style={styles.percentBody}>
              <AppText style={styles.percentValue}>{Math.round(percent)}%</AppText>
              <AppText variant="bodySmall" color={colors.textMuted}>
                {counts.done} de {counts.total} tarefas concluídas
              </AppText>
            </View>
            <View style={styles.chartWrap}>
              <BarChart
                data={bars.length > 0 ? bars : [0, 0, 0, 0, 0]}
                height={74}
                barColor={colors.secondary}
                accessibilityLabel="Progresso de tarefas por matéria"
              />
            </View>
          </Card>

          {sections.length === 0 ? (
            <EmptyState
              icon="chart"
              title="Ainda sem registros de estudo"
              message="Registre minutos de exercícios, vídeos ou apostilas para ver a quebra por matéria."
              actionLabel="Registrar estudo"
              onAction={() => navigation.navigate('StudyTime')}
            />
          ) : (
            <View style={styles.sections}>
              {sections.map(({ subject, minutes }) => (
                <View key={subject.idMateria} style={styles.section}>
                  <View style={styles.subjectPill}>
                    <AppText style={styles.subjectPillText} color={colors.onPrimary}>
                      {subject.nome}
                    </AppText>
                  </View>
                  {minutes
                    .filter((entry) => entry.minutes > 0)
                    .map((entry) => (
                      <View key={entry.type} style={styles.typeRow}>
                        <View style={styles.typePill}>
                          <AppText variant="labelLarge" color={colors.primary}>
                            {TYPE_LABEL[entry.type]}
                          </AppText>
                        </View>
                        <View style={styles.hoursPill}>
                          <AppText variant="labelLarge" color={colors.primary}>
                            {formatHr(entry.minutes)}
                          </AppText>
                        </View>
                      </View>
                    ))}
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

function formatHr(minutes: number): string {
  const hours = minutes / 60;
  return `${formatNumber(hours, hours % 1 === 0 ? 0 : 1)}Hr`;
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.lg,
  },
  skeletons: {
    gap: spacing.md,
  },
  percentCard: {
    overflow: 'hidden',
  },
  percentHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  percentBody: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: 2,
  },
  percentValue: {
    fontFamily: fontFamily.bold,
    fontSize: 44,
    lineHeight: 52,
    color: colors.primary,
    letterSpacing: -0.6,
    marginTop: spacing.sm,
  },
  chartWrap: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  sections: {
    gap: spacing.xxl,
  },
  section: {
    gap: spacing.sm,
  },
  subjectPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    marginBottom: spacing.xs,
    transform: [{ skewX: '-3deg' }],
  },
  subjectPillText: {
    fontFamily: fontFamily.bold,
    fontSize: 16,
    transform: [{ skewX: '3deg' }],
  },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  typePill: {
    flex: 1,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.level1,
  },
  hoursPill: {
    width: 72,
    height: 38,
    borderRadius: radius.md,
    borderWidth: 1.2,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
