import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import type { TarefaResponse } from '../api/types';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { TaskCard } from '../components/TaskCard';
import { AppText } from '../components/ui/AppText';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import {
  useCompleteTarefaMutation,
  useReopenTarefaMutation,
} from '../hooks/mutations';
import {
  useMaterias,
  usePriorizadas,
  useProgressoMaterias,
  useTarefas,
} from '../hooks/queries';
import { normalizeProgressMap } from '../lib/progress';
import { daysUntil } from '../lib/dates';
import type { RootStackParamList, TaskFilter } from '../navigation/types';
import { colors, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'Tasks'>;

const FILTERS = [
  { value: 'priorizadas' as const, label: 'Priorizadas' },
  { value: 'todas' as const, label: 'Todas' },
  { value: 'pendentes' as const, label: 'Pendentes' },
  { value: 'atrasadas' as const, label: 'Atrasadas' },
  { value: 'concluidas' as const, label: 'Concluídas' },
];

export function TasksScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const [filter, setFilter] = useState<TaskFilter>(route.params?.filter ?? 'priorizadas');

  const priorizadas = usePriorizadas();
  const tarefas = useTarefas();
  const materias = useMaterias();
  const progresso = useProgressoMaterias();
  const complete = useCompleteTarefaMutation();
  const reopen = useReopenTarefaMutation();

  const progressMap = normalizeProgressMap(progresso.data);
  const subjectMap = useMemo(() => {
    const map = new Map<number, { nome: string; dificuldade: number }>();
    for (const subject of materias.data ?? []) {
      map.set(subject.idMateria, { nome: subject.nome, dificuldade: subject.dificuldade });
    }
    return map;
  }, [materias.data]);

  const data = useMemo(() => {
    if (filter === 'priorizadas') return priorizadas.data ?? [];
    const all = tarefas.data ?? [];
    if (filter === 'concluidas') {
      return all
        .filter((task) => task.concluida)
        .sort((a, b) => b.dataVencimento.localeCompare(a.dataVencimento));
    }
    if (filter === 'atrasadas') {
      return all
        .filter((task) => !task.concluida && task.dataVencimento && daysUntil(task.dataVencimento) < 0)
        .sort((a, b) => a.dataVencimento.localeCompare(b.dataVencimento));
    }
    if (filter === 'pendentes') {
      return all
        .filter((task) => !task.concluida)
        .sort((a, b) => a.dataVencimento.localeCompare(b.dataVencimento));
    }
    return [...all].sort((a, b) => {
      if (a.concluida !== b.concluida) return a.concluida ? 1 : -1;
      return a.dataVencimento.localeCompare(b.dataVencimento);
    });
  }, [filter, priorizadas.data, tarefas.data]);

  const counts = useMemo(() => {
    const all = tarefas.data ?? [];
    return {
      priorizadas: priorizadas.data?.length ?? 0,
      todas: all.length,
      pendentes: all.filter((task) => !task.concluida).length,
      atrasadas: all.filter(
        (task) => !task.concluida && task.dataVencimento && daysUntil(task.dataVencimento) < 0,
      ).length,
      concluidas: all.filter((task) => task.concluida).length,
    } satisfies Record<TaskFilter, number>;
  }, [priorizadas.data, tarefas.data]);

  const toggle = (task: TarefaResponse) => {
    const action = task.concluida ? reopen : complete;
    void action.mutateAsync(task.idTarefa).catch((error) => {
      Alert.alert('Não foi possível atualizar', normalizeApiError(error).message);
    });
  };

  const refresh = () => {
    void Promise.all([priorizadas.refetch(), tarefas.refetch(), materias.refetch()]);
  };

  const refreshing = priorizadas.isRefetching || tarefas.isRefetching;
  const loading =
    (filter === 'priorizadas' ? priorizadas.isLoading : tarefas.isLoading) && data.length === 0;
  const error = filter === 'priorizadas' ? priorizadas.isError : tarefas.isError;

  const header = <AppHeader onMenu={() => navigation.navigate('Menu')} />;

  return (
    <Screen
      scroll={false}
      header={header}
      contentContainerStyle={styles.content}
      footer={
        <View style={styles.footer}>
          <Button
            title="Nova tarefa"
            icon="plus"
            size="lg"
            fullWidth
            onPress={() => navigation.navigate('TaskForm', {})}
          />
        </View>
      }
    >
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            <AppText variant="headlineSmall">Tarefas</AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              {data.length} {data.length === 1 ? 'item' : 'itens'} nesta visão
            </AppText>
          </View>
          <Button
            title="Nova"
            icon="plus"
            size="sm"
            variant="outline"
            onPress={() => navigation.navigate('TaskForm', {})}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
          style={styles.filtersScroll}
          accessibilityRole="tablist"
        >
          {FILTERS.map((option) => (
            <Chip
              key={option.value}
              label={`${option.label} · ${counts[option.value]}`}
              selected={filter === option.value}
              onPress={() => setFilter(option.value)}
              accessibilityLabel={`${option.label}, ${counts[option.value]} tarefas`}
            />
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.skeletons}>
          {[0, 1, 2, 3].map((key) => (
            <Skeleton key={key} height={88} borderRadius={16} />
          ))}
        </View>
      ) : error ? (
        <ErrorState onRetry={refresh} message="Não foi possível carregar suas tarefas." />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.idTarefa)}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item }) => {
            const subject = item.materiaId ? subjectMap.get(item.materiaId) : undefined;
            return (
              <TaskCard
                task={item}
                subjectName={subject?.nome ?? ('nomeMateria' in item ? (item.nomeMateria as string) : null)}
                difficulty={subject?.dificuldade ?? 1}
                progress={item.materiaId ? progressMap[item.materiaId] ?? 0 : 0}
                onPress={() => navigation.navigate('TaskForm', { taskId: item.idTarefa })}
                onToggle={() => toggle(item)}
              />
            );
          }}
          ListEmptyComponent={
            <EmptyState
              icon={filter === 'concluidas' ? 'check' : filter === 'atrasadas' ? 'alert' : 'task'}
              title={
                filter === 'priorizadas'
                  ? 'Nenhuma tarefa prioritária'
                  : filter === 'concluidas'
                    ? 'Nada concluído ainda'
                    : filter === 'atrasadas'
                      ? 'Nenhuma tarefa atrasada'
                      : filter === 'pendentes'
                        ? 'Nenhuma tarefa pendente'
                        : 'Nenhuma tarefa por aqui'
              }
              message={
                filter === 'priorizadas'
                  ? 'Tarefas concluídas e sem matéria não entram na lista priorizada.'
                  : filter === 'atrasadas'
                    ? 'Tudo em dia. As tarefas com prazo vencido aparecem aqui.'
                    : filter === 'pendentes'
                      ? 'Tudo concluído. Crie uma nova tarefa para continuar.'
                      : 'Crie uma tarefa para começar a organizar seus estudos.'
              }
              actionLabel="Nova tarefa"
              onAction={() => navigation.navigate('TaskForm', {})}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
  },
  top: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  titleText: {
    flex: 1,
    gap: 2,
  },
  filtersScroll: {
    marginHorizontal: -spacing.xl,
  },
  filters: {
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: 2,
  },
  list: {
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.sm,
  },
  skeletons: {
    gap: spacing.sm,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
  },
});
