import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { RefreshControl, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { BarChart } from '../components/ui/BarChart';
import { Card } from '../components/ui/Card';
import { DonutChart } from '../components/ui/DonutChart';
import { ErrorState } from '../components/ui/ErrorState';
import { IconButton } from '../components/ui/IconButton';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { Icon } from '../components/Icon';
import { StudyTimerCard } from '../components/StudyTimerCard';
import {
  useDesempenho,
  useMaterias,
  usePriorizadas,
  useProgresso,
  useProgressoMaterias,
  useTarefas,
  useTempo,
} from '../hooks/queries';
import { formatMinutes, formatMonthYear, relativeDue } from '../lib/dates';
import { ratio } from '../lib/numbers';
import { normalizeProgressMap, taskCounts } from '../lib/progress';
import type { RootStackParamList } from '../navigation/types';
import { usePreferences } from '../stores/preferences';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const DONUT_COLORS = ['#95C5EB', '#C6C0BB', '#6F8FB0', '#E0D5C7', '#4E6A8A', '#A8C8E4'];

export function HomeScreen() {
  const navigation = useNavigation<Nav>();
  const { width } = useWindowDimensions();
  const twoColumns = width >= 400;
  const now = new Date();
  const mes = now.getMonth() + 1;
  const ano = now.getFullYear();

  const priorizadas = usePriorizadas();
  const tarefas = useTarefas();
  const materias = useMaterias();
  const desempenho = useDesempenho(mes, ano);
  const tempo = useTempo();
  const progresso = useProgresso();
  const progressoMaterias = useProgressoMaterias();
  const weeklyGoalHours = usePreferences((state) => state.weeklyGoalHours);

  const isLoading =
    (priorizadas.isLoading && !priorizadas.data) ||
    (tarefas.isLoading && !tarefas.data) ||
    (materias.isLoading && !materias.data);
  const isError = priorizadas.isError && tarefas.isError && materias.isError;

  const refresh = () => {
    void Promise.all([
      priorizadas.refetch(),
      tarefas.refetch(),
      materias.refetch(),
      desempenho.refetch(),
      tempo.refetch(),
      progresso.refetch(),
      progressoMaterias.refetch(),
    ]);
  };

  const refreshing =
    priorizadas.isRefetching ||
    tarefas.isRefetching ||
    materias.isRefetching ||
    desempenho.isRefetching;

  const percent = progresso.data ?? 0;
  const counts = taskCounts(tarefas.data ?? []);
  const progressMap = normalizeProgressMap(progressoMaterias.data);
  const subjects = materias.data ?? [];
  const bars = subjects.slice(0, 7).map((subject) => progressMap[subject.idMateria] ?? 0);

  const perfRows = desempenho.data ?? [];
  const totalHours = perfRows.reduce((acc, row) => acc + row.horasConcluidas, 0);
  const totalGoal = perfRows.reduce((acc, row) => acc + row.horasMeta, 0);
  const perfPercent = ratio(totalHours, totalGoal);
  const donutSegments = perfRows
    .filter((row) => row.horasConcluidas > 0)
    .slice(0, 6)
    .map((row, index) => ({ value: row.horasConcluidas, color: DONUT_COLORS[index % DONUT_COLORS.length] }));

  const monthMinutes = (tempo.data ?? [])
    .filter((row) => row.mes === mes && row.ano === ano)
    .reduce((acc, row) => acc + row.minutosAtividade + row.minutosVideo + row.minutosApostila, 0);
  const monthlyGoalMinutes = Math.round(weeklyGoalHours * 4.33 * 60);
  const studyPercent = ratio(monthMinutes, monthlyGoalMinutes);

  const header = <AppHeader onMenu={() => navigation.navigate('Menu')} />;

  if (isLoading) {
    return (
      <Screen header={header} contentContainerStyle={styles.content}>
        <View style={styles.columns}>
          <View style={styles.column}>
            <Skeleton height={230} borderRadius={radius.xl} />
            <Skeleton height={250} borderRadius={radius.xl} />
          </View>
          <View style={styles.column}>
            <Skeleton height={280} borderRadius={radius.xl} />
            <Skeleton height={200} borderRadius={radius.xl} />
          </View>
        </View>
      </Screen>
    );
  }

  if (isError) {
    return (
      <Screen header={header}>
        <ErrorState
          message="Não conseguimos carregar seu painel. Confira se a API está no ar e tente novamente."
          onRetry={refresh}
        />
      </Screen>
    );
  }

  const percentageCard = (
    <Card variant="outlined" padding={0} style={styles.shell}>
      <View style={styles.darkHeader}>
        <AppText variant="titleMedium" color={colors.onPrimary}>
          Porcentagem
        </AppText>
      </View>
      <View style={styles.metricBody}>
        <AppText style={styles.bigMetric}>{Math.round(percent)}%</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {counts.done} de {counts.total} tarefas concluídas
        </AppText>
      </View>
      <View style={styles.chartFooter}>
        <BarChart
          data={bars.length > 0 ? bars : [0, 0, 0, 0, 0]}
          height={62}
          barColor={colors.secondary}
          accessibilityLabel="Progresso por matéria"
        />
      </View>
    </Card>
  );

  const tasksCard = (
    <Card variant="dark" padding={0} style={styles.shell} onPress={() => navigation.navigate('Tasks')}>
      <View style={styles.darkCardHeader}>
        <AppText variant="titleMedium" color={colors.onPrimary}>
          Tarefas
        </AppText>
        <AppText variant="labelSmall" color={colors.secondary}>
          {priorizadas.data?.length ?? 0} em aberto
        </AppText>
      </View>
      {(priorizadas.data ?? []).length === 0 ? (
        <View style={styles.emptyTasks}>
          <Icon name="check" size={22} color={colors.secondary} />
          <AppText variant="bodySmall" color={colors.onPrimary} align="center">
            Tudo em dia por aqui.
          </AppText>
        </View>
      ) : (
        (priorizadas.data ?? []).slice(0, 4).map((task, index, list) => {
          const due = relativeDue(task.dataVencimento);
          return (
            <View key={task.idTarefa} style={[styles.taskRow, index < list.length - 1 && styles.taskDivider]}>
              <View style={styles.taskIcon}>
                <Icon name="target" size={16} color={colors.onPrimary} />
              </View>
              <View style={styles.taskText}>
                <AppText variant="labelLarge" color={colors.onPrimary} numberOfLines={1}>
                  {task.titulo}
                </AppText>
                <AppText variant="bodySmall" color={colors.secondary} numberOfLines={1}>
                  {task.nomeMateria ?? 'Sem matéria'} · {due.label}
                </AppText>
              </View>
              <Icon name="chevronRight" size={16} color={colors.onPrimary} />
            </View>
          );
        })
      )}
    </Card>
  );

  const performanceCard = (
    <Card variant="outlined" padding={0} style={styles.shell} onPress={() => navigation.navigate('Performance')}>
      <View style={styles.metricBody}>
        <AppText variant="titleMedium" color={colors.primary}>
          Desempenho
        </AppText>
        <AppText style={styles.bigMetric}>{Math.round(perfPercent)}%</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {totalGoal > 0 ? `${formatHours(totalHours)} de ${formatHours(totalGoal)}` : 'Defina uma meta mensal'}
        </AppText>
      </View>
      <View style={styles.donutWrap}>
        <DonutChart
          segments={donutSegments}
          size={172}
          thickness={34}
          trackColor={colors.primary}
          accessibilityLabel={`${Math.round(perfPercent)}% da meta mensal`}
        />
      </View>
      <View style={styles.darkStrip} />
    </Card>
  );

  const subjectsCard = (
    <Card variant="outlined" padding={0} style={styles.shell}>
      <View style={styles.cardHeaderRow}>
        <AppText variant="titleMedium" color={colors.primary}>
          Matérias
        </AppText>
        <IconButton
          name="plus"
          accessibilityLabel="Nova matéria"
          size={18}
          onPress={() => navigation.navigate('SubjectForm')}
        />
      </View>
      {subjects.length === 0 ? (
        <View style={styles.emptySubjects}>
          <AppText variant="bodySmall" color={colors.textMuted} align="center">
            Cadastre sua primeira matéria para acompanhar o progresso.
          </AppText>
        </View>
      ) : (
        subjects.slice(0, 6).map((subject, index, list) => (
          <View
            key={subject.idMateria}
            style={[styles.subjectRow, index < list.length - 1 && styles.subjectDivider]}
          >
            <Icon name="heart" size={18} color={colors.primary} filled />
            <AppText variant="labelLarge" color={colors.primary} numberOfLines={1} style={styles.subjectName}>
              {subject.nome}
            </AppText>
            <AppText variant="labelSmall" color={colors.textMuted}>
              {Math.round(progressMap[subject.idMateria] ?? 0)}%
            </AppText>
          </View>
        ))
      )}
      {subjects.length > 0 ? (
        <View style={styles.cardFooter}>
          <AppText
            variant="labelMedium"
            color={colors.primary}
            onPress={() => navigation.navigate('Subjects')}
            accessibilityRole="button"
          >
            Ver todas
          </AppText>
        </View>
      ) : null}
    </Card>
  );

  const studyCard = (
    <Card variant="outlined" padding={0} style={styles.shell} onPress={() => navigation.navigate('StudyTotal')}>
      <View style={styles.metricBody}>
        <AppText variant="titleMedium" color={colors.primary}>
          Tempo de estudo
        </AppText>
        <AppText style={styles.bigMetric}>{Math.round(studyPercent)}%</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {formatMinutes(monthMinutes)} este mês
        </AppText>
      </View>
      <View style={styles.studyBarWrap}>
        <ProgressBar
          value={studyPercent}
          height={22}
          color={colors.primary}
          trackColor={colors.outlineVariant}
          accessibilityLabel="Tempo de estudo em relação à meta semanal"
        />
      </View>
    </Card>
  );

  return (
    <Screen
      header={header}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.background}
        />
      }
    >
      <AppText variant="bodySmall" color={colors.textMuted} style={styles.monthLabel}>
        {formatMonthYear(mes, ano)}
      </AppText>
      <StudyTimerCard style={styles.timerCard} />
      {twoColumns ? (
        <View style={styles.columns}>
          <View style={styles.column}>
            {percentageCard}
            {performanceCard}
            {studyCard}
          </View>
          <View style={styles.column}>
            {tasksCard}
            {subjectsCard}
          </View>
        </View>
      ) : (
        <View style={styles.singleColumn}>
          {percentageCard}
          {tasksCard}
          {performanceCard}
          {subjectsCard}
          {studyCard}
        </View>
      )}
    </Screen>
  );
}

function formatHours(hours: number): string {
  return `${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 }).format(hours)} h`;
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
  },
  monthLabel: {
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  timerCard: {
    marginBottom: spacing.md,
  },
  columns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  column: {
    flex: 1,
    gap: spacing.md,
  },
  singleColumn: {
    gap: spacing.md,
  },
  shell: {
    overflow: 'hidden',
  },
  darkHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  darkCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  metricBody: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: 2,
  },
  bigMetric: {
    fontFamily: fontFamily.bold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -0.6,
    color: colors.primary,
  },
  chartFooter: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  taskDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,245,232,0.18)',
  },
  taskIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    borderWidth: 1.2,
    borderColor: colors.onPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskText: {
    flex: 1,
    gap: 1,
  },
  emptyTasks: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
  },
  donutWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: spacing.md,
  },
  darkStrip: {
    height: 26,
    backgroundColor: colors.primary,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
  },
  subjectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  subjectDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  subjectName: {
    flex: 1,
  },
  cardFooter: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
  },
  emptySubjects: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  studyBarWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
});
