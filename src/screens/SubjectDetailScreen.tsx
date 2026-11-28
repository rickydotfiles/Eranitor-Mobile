import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import type { TopicoResponse } from '../api/types';
import { Icon } from '../components/Icon';
import { MonthSelector } from '../components/MonthSelector';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { TaskCard } from '../components/TaskCard';
import { AppText } from '../components/ui/AppText';
import { Badge } from '../components/ui/Badge';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { IconButton } from '../components/ui/IconButton';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { Skeleton } from '../components/ui/Skeleton';
import { TextField } from '../components/ui/TextField';
import {
  useCompleteTarefaMutation,
  useCompleteTopicoMutation,
  useCreateTopicoMutation,
  useDeleteTopicoMutation,
  useReopenTarefaMutation,
  useSetSubjectGoalMutation,
  useUpdateMateriaMutation,
  useUpdateTopicoMutation,
} from '../hooks/mutations';
import {
  useDesempenhoMateria,
  useMaterias,
  useProgressoMaterias,
  useTarefasPorMateria,
  useTopicos,
} from '../hooks/queries';
import { formatMonthYear } from '../lib/dates';
import { formatNumber, ratio } from '../lib/numbers';
import { normalizeProgressMap } from '../lib/progress';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';
import { DifficultyDots } from './SubjectsScreen';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'SubjectDetail'>;

type Tab = 'topicos' | 'tarefas' | 'desempenho';

const TABS = [
  { value: 'topicos' as const, label: 'Tópicos' },
  { value: 'tarefas' as const, label: 'Tarefas' },
  { value: 'desempenho' as const, label: 'Desempenho' },
];

export function SubjectDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { subjectId } = route.params;
  const now = new Date();

  const materias = useMaterias();
  const subject = (materias.data ?? []).find((row) => row.idMateria === subjectId);

  const topicos = useTopicos(subjectId);
  const tarefas = useTarefasPorMateria(subjectId);
  const progresso = useProgressoMaterias();

  const updateSubject = useUpdateMateriaMutation();
  const createTopic = useCreateTopicoMutation();
  const updateTopic = useUpdateTopicoMutation();
  const completeTopic = useCompleteTopicoMutation();
  const deleteTopic = useDeleteTopicoMutation();
  const completeTask = useCompleteTarefaMutation();
  const reopenTask = useReopenTarefaMutation();
  const setGoal = useSetSubjectGoalMutation();

  const [tab, setTab] = useState<Tab>('topicos');
  const [newTopic, setNewTopic] = useState('');
  const [topicError, setTopicError] = useState<string | null>(null);
  const [period, setPeriod] = useState({ mes: now.getMonth() + 1, ano: now.getFullYear() });
  const [goalValue, setGoalValue] = useState('');
  const [goalError, setGoalError] = useState<string | null>(null);
  const [goalSuccess, setGoalSuccess] = useState<string | null>(null);

  const desempenho = useDesempenhoMateria(subjectId, period.mes, period.ano);

  const progressMap = normalizeProgressMap(progresso.data);
  const percent = progressMap[subjectId] ?? 0;
  const tasks = tarefas.data ?? [];
  const topics = topicos.data ?? [];

  useEffect(() => {
    if (desempenho.data) {
      setGoalValue(desempenho.data.horasMeta > 0 ? String(desempenho.data.horasMeta) : '');
    }
  }, [desempenho.data?.horasMeta, period.mes, period.ano]);

  if (materias.isLoading && !subject) {
    return (
      <Screen header={<AppHeader onBack={() => navigation.goBack()} />} contentContainerStyle={styles.content}>
        <Skeleton height={200} borderRadius={radius.xl} />
        <Skeleton height={52} borderRadius={radius.full} />
        <Skeleton height={140} borderRadius={radius.xl} />
      </Screen>
    );
  }

  if (!subject) {
    return (
      <Screen header={<AppHeader onBack={() => navigation.goBack()} />}>
        <ErrorState
          title="Matéria não encontrada"
          message="Volte para a lista de matérias e tente novamente."
          onRetry={() => navigation.goBack()}
        />
      </Screen>
    );
  }

  const toggleActive = async (value: boolean) => {
    try {
      await updateSubject.mutateAsync({
        materiaId: subject.idMateria,
        payload: { nome: subject.nome, ativa: value, dificuldade: subject.dificuldade },
      });
    } catch (error) {
      Alert.alert('Não foi possível atualizar', normalizeApiError(error).message);
    }
  };

  const addTopic = async () => {
    const name = newTopic.trim();
    if (!name) {
      setTopicError('Digite o nome do tópico.');
      return;
    }
    setTopicError(null);
    try {
      await createTopic.mutateAsync({ materiaId: subjectId, nome: name });
      setNewTopic('');
    } catch (error) {
      setTopicError(normalizeApiError(error).message);
    }
  };

  const toggleTopic = (topic: TopicoResponse) => {
    const action = topic.concluido
      ? updateTopic.mutateAsync({
          topicoId: topic.idTopico,
          materiaId: subjectId,
          nome: topic.nome,
          concluido: false,
        })
      : completeTopic.mutateAsync({ topicoId: topic.idTopico, materiaId: subjectId });
    void action.catch((error) => {
      Alert.alert('Não foi possível atualizar', normalizeApiError(error).message);
    });
  };

  const confirmDeleteTopic = (topic: TopicoResponse) => {
    Alert.alert('Excluir tópico', `Deseja excluir “${topic.nome}”?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => {
          void deleteTopic
            .mutateAsync({ topicoId: topic.idTopico, materiaId: subjectId })
            .catch((error) => {
              Alert.alert('Não foi possível excluir', normalizeApiError(error).message);
            });
        },
      },
    ]);
  };

  const toggleTask = (taskId: number, concluida: boolean) => {
    const action = concluida ? reopenTask : completeTask;
    void action.mutateAsync(taskId).catch((error) => {
      Alert.alert('Não foi possível atualizar', normalizeApiError(error).message);
    });
  };

  const saveGoal = async () => {
    setGoalError(null);
    setGoalSuccess(null);
    const hours = Number.parseInt(goalValue.replace(/[^0-9]/g, ''), 10);
    if (!Number.isFinite(hours) || hours <= 0) {
      setGoalError('Informe uma meta em horas maior que zero.');
      return;
    }
    try {
      await setGoal.mutateAsync({
        materiaId: subjectId,
        mes: period.mes,
        ano: period.ano,
        horasMeta: hours,
      });
      setGoalSuccess(`Meta de ${hours} h salva para ${formatMonthYear(period.mes, period.ano)}.`);
    } catch (error) {
      setGoalError(normalizeApiError(error).message);
    }
  };

  const goalHours = desempenho.data?.horasConcluidas ?? 0;
  const goalTarget = desempenho.data?.horasMeta ?? 0;
  const goalPercent = ratio(goalHours, goalTarget);

  return (
    <Screen
      header={
        <AppHeader
          onBack={() => navigation.goBack()}
          right={
            <IconButton
              name="pencil"
              accessibilityLabel="Editar matéria"
              onPress={() => navigation.navigate('SubjectForm', { subjectId })}
            />
          }
        />
      }
      contentContainerStyle={styles.content}
    >
      <Card variant="cream" padding={spacing.lg} style={styles.subjectCard}>
        <View style={styles.subjectTop}>
          <View style={styles.subjectTitle}>
            <AppText variant="headlineSmall" numberOfLines={2}>
              {subject.nome}
            </AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              {tasks.length} tarefas · {topics.length} tópicos
            </AppText>
          </View>
          <Badge label={subject.ativa ? 'Ativa' : 'Inativa'} tone={subject.ativa ? 'success' : 'muted'} />
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <AppText variant="labelSmall" color={colors.textMuted}>
              Dificuldade
            </AppText>
            <DifficultyDots value={subject.dificuldade} size={10} />
          </View>
          <View style={styles.metaItemRight}>
            <AppText variant="labelSmall" color={colors.textMuted}>
              Progresso das tarefas
            </AppText>
            <AppText variant="titleSmall">{Math.round(percent)}%</AppText>
          </View>
        </View>
        <ProgressBar
          value={percent}
          height={9}
          color={colors.primary}
          trackColor={colors.outlineVariant}
          accessibilityLabel="Progresso das tarefas da matéria"
        />

        <View style={styles.actionRow}>
          <Button
            title="Nova tarefa"
            icon="plus"
            size="sm"
            variant="soft"
            onPress={() => navigation.navigate('TaskForm', { materiaId: subjectId })}
          />
          <Button
            title="Editar"
            icon="pencil"
            size="sm"
            variant="outline"
            onPress={() => navigation.navigate('SubjectForm', { subjectId })}
          />
        </View>

        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <AppText variant="titleSmall">Matéria ativa</AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              Inativas não entram na distribuição de metas.
            </AppText>
          </View>
          <Switch
            value={subject.ativa}
            onValueChange={toggleActive}
            disabled={updateSubject.isPending}
            trackColor={{ false: colors.outlineVariant, true: colors.secondary }}
            thumbColor={subject.ativa ? colors.primary : colors.surface}
            accessibilityLabel="Matéria ativa"
          />
        </View>
      </Card>

      <SegmentedControl options={TABS} value={tab} onChange={setTab} compact />

      {tab === 'topicos' ? (
        <View style={styles.tabContent}>
          <View style={styles.addRow}>
            <TextField
              label="Novo tópico"
              value={newTopic}
              onChangeText={(value) => {
                setNewTopic(value);
                if (topicError) setTopicError(null);
              }}
              placeholder="Exemplo: Revolução Industrial"
              error={topicError}
              containerStyle={styles.addField}
              onSubmitEditing={addTopic}
              returnKeyType="done"
              onClear={() => setNewTopic('')}
            />
            <Button
              title="Adicionar"
              size="sm"
              icon="plus"
              onPress={addTopic}
              loading={createTopic.isPending}
              style={styles.addButton}
            />
          </View>

          {topics.length === 0 ? (
            <EmptyState
              icon="book"
              title="Nenhum tópico ainda"
              message="Divida a matéria em tópicos para acompanhar o que já foi estudado."
              compact
            />
          ) : (
            <View style={styles.topicList}>
              {topics.map((topic) => (
                <View key={topic.idTopico} style={styles.topicRow}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: topic.concluido }}
                    accessibilityLabel={topic.concluido ? 'Reabrir tópico' : 'Concluir tópico'}
                    onPress={() => toggleTopic(topic)}
                    hitSlop={8}
                    style={[styles.checkbox, topic.concluido && styles.checkboxDone]}
                  >
                    {topic.concluido ? (
                      <Icon name="check" size={14} color={colors.onPrimary} strokeWidth={2.4} />
                    ) : null}
                  </Pressable>
                  <AppText
                    variant="bodyLarge"
                    style={[styles.topicName, topic.concluido && styles.topicDone]}
                    numberOfLines={2}
                  >
                    {topic.nome}
                  </AppText>
                  <IconButton
                    name="trash"
                    accessibilityLabel={`Excluir tópico ${topic.nome}`}
                    size={18}
                    onPress={() => confirmDeleteTopic(topic)}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      ) : null}

      {tab === 'tarefas' ? (
        <View style={styles.tabContent}>
          <View style={styles.tabHeader}>
            <AppText variant="titleMedium">Tarefas da matéria</AppText>
            <Button
              title="Nova"
              size="sm"
              icon="plus"
              variant="outline"
              onPress={() => navigation.navigate('TaskForm', { materiaId: subjectId })}
            />
          </View>

          {tarefas.isLoading && !tarefas.data ? (
            <Skeleton height={90} borderRadius={radius.lg} />
          ) : tasks.length === 0 ? (
            <EmptyState
              icon="task"
              title="Nenhuma tarefa nesta matéria"
              message="Crie uma tarefa para começar a acompanhar prazos e prioridade."
              actionLabel="Nova tarefa"
              onAction={() => navigation.navigate('TaskForm', { materiaId: subjectId })}
              compact
            />
          ) : (
            <View style={styles.taskList}>
              {tasks.map((task) => (
                <TaskCard
                  key={task.idTarefa}
                  task={task}
                  subjectName={subject.nome}
                  difficulty={subject.dificuldade}
                  progress={percent}
                  onPress={() => navigation.navigate('TaskForm', { taskId: task.idTarefa })}
                  onToggle={() => toggleTask(task.idTarefa, task.concluida)}
                />
              ))}
            </View>
          )}
        </View>
      ) : null}

      {tab === 'desempenho' ? (
        <View style={styles.tabContent}>
          <MonthSelector mes={period.mes} ano={period.ano} onChange={setPeriod} />

          <Card variant="dark" padding={spacing.xl} style={styles.goalCard}>
            <View style={styles.goalHeader}>
              <AppText variant="titleMedium" color={colors.onPrimary}>
                Horas no mês
              </AppText>
              <AppText variant="labelSmall" color={colors.secondary} style={styles.goalHours}>
                {formatNumber(goalHours, goalHours % 1 === 0 ? 0 : 1)}/
                {formatNumber(goalTarget, goalTarget % 1 === 0 ? 0 : 1)} h
              </AppText>
            </View>
            <AppText style={styles.goalPercent}>{Math.round(goalPercent)}%</AppText>
            <ProgressBar
              value={goalPercent}
              height={16}
              color={colors.secondary}
              trackColor={colors.primaryContainer}
              accessibilityLabel={`${Math.round(goalPercent)}% da meta da matéria`}
            />
            {goalTarget <= 0 ? (
              <AppText variant="bodySmall" color={colors.secondary}>
                Sem meta definida para este mês.
              </AppText>
            ) : null}
          </Card>

          <View style={styles.goalForm}>
            <AppText variant="titleMedium">Definir meta mensal</AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              A meta é por matéria e por mês. Use horas inteiras maiores que zero.
            </AppText>
            {goalError ? <Banner tone="error" message={goalError} /> : null}
            {goalSuccess ? (
              <Banner tone="success" message={goalSuccess} onClose={() => setGoalSuccess(null)} />
            ) : null}
            <TextField
              label="Horas"
              value={goalValue}
              onChangeText={(value) => {
                setGoalValue(value.replace(/[^0-9]/g, ''));
                if (goalError) setGoalError(null);
              }}
              keyboardType="number-pad"
              placeholder="Exemplo: 13"
              helper="Ex.: 13 h por mês."
            />
            <Button
              title="Salvar meta"
              size="md"
              fullWidth
              loading={setGoal.isPending}
              onPress={saveGoal}
            />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.lg,
  },
  subjectCard: {
    gap: spacing.md,
  },
  subjectTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  subjectTitle: {
    flex: 1,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  metaItem: {
    gap: 4,
  },
  metaItemRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.outlineVariant,
    paddingTop: spacing.md,
  },
  switchText: {
    flex: 1,
    gap: 2,
  },
  tabContent: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  addField: {
    flex: 1,
  },
  addButton: {
    marginBottom: 4,
  },
  topicList: {
    gap: spacing.sm,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radius.lg,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    paddingVertical: spacing.sm,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: radius.full,
    borderWidth: 1.6,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.primary,
  },
  topicName: {
    flex: 1,
  },
  topicDone: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  tabHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  taskList: {
    gap: spacing.sm,
  },
  goalCard: {
    gap: spacing.xs,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  goalHours: {
    textAlign: 'right',
  },
  goalPercent: {
    fontSize: 40,
    lineHeight: 48,
    fontFamily: fontFamily.bold,
    color: colors.onPrimary,
    marginTop: spacing.sm,
  },
  goalForm: {
    gap: spacing.sm,
  },
});
