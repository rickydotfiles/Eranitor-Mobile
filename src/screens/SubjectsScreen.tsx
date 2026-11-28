import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Icon } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Skeleton } from '../components/ui/Skeleton';
import { useMaterias, useProgressoMaterias, useTarefas } from '../hooks/queries';
import { normalizeProgressMap } from '../lib/progress';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const FILTERS = [
  { value: 'todas' as const, label: 'Todas' },
  { value: 'ativas' as const, label: 'Ativas' },
  { value: 'inativas' as const, label: 'Inativas' },
];

export function SubjectsScreen() {
  const navigation = useNavigation<Nav>();
  const [filter, setFilter] = useState<'todas' | 'ativas' | 'inativas'>('todas');

  const materias = useMaterias();
  const progresso = useProgressoMaterias();
  const tarefas = useTarefas();

  const progressMap = normalizeProgressMap(progresso.data);
  const taskCounts = useMemo(() => {
    const map = new Map<number, { total: number; done: number }>();
    for (const task of tarefas.data ?? []) {
      if (!task.materiaId) continue;
      const current = map.get(task.materiaId) ?? { total: 0, done: 0 };
      current.total += 1;
      if (task.concluida) current.done += 1;
      map.set(task.materiaId, current);
    }
    return map;
  }, [tarefas.data]);

  const list = (materias.data ?? []).filter((subject) => {
    if (filter === 'ativas') return subject.ativa;
    if (filter === 'inativas') return !subject.ativa;
    return true;
  });

  const loading = materias.isLoading && !materias.data;
  const error = materias.isError && !materias.data;

  return (
    <Screen
      header={
        <AppHeader
          onMenu={() => navigation.navigate('Menu')}
          right={
            <Button
              title="Nova"
              icon="plus"
              size="sm"
              variant="outline"
              onPress={() => navigation.navigate('SubjectForm')}
            />
          }
        />
      }
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={materias.isRefetching}
          onRefresh={() =>
            void Promise.all([materias.refetch(), progresso.refetch(), tarefas.refetch()])
          }
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.heading}>
        <AppText variant="headlineSmall">Matérias</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {materias.data?.length ?? 0} cadastradas ·{' '}
          {(materias.data ?? []).filter((subject) => subject.ativa).length} ativas
        </AppText>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            size="sm"
            selected={filter === item.value}
            onPress={() => setFilter(item.value)}
          />
        ))}
      </View>

      {loading ? (
        <View style={styles.list}>
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} height={130} borderRadius={radius.xl} />
          ))}
        </View>
      ) : error ? (
        <ErrorState
          message="Não foi possível carregar suas matérias."
          onRetry={() => void materias.refetch()}
        />
      ) : list.length === 0 ? (
        <EmptyState
          icon="heart"
          title={filter === 'inativas' ? 'Nenhuma matéria inativa' : 'Nenhuma matéria por aqui'}
          message={
            filter === 'inativas'
              ? 'Tudo ativo. Você pode desativar uma matéria sem perder o histórico.'
              : 'Cadastre suas matérias para organizar tarefas, tópicos e metas.'
          }
          actionLabel="Nova matéria"
          onAction={() => navigation.navigate('SubjectForm')}
        />
      ) : (
        <View style={styles.list}>
          {list.map((subject) => {
            const percent = progressMap[subject.idMateria] ?? 0;
            const counts = taskCounts.get(subject.idMateria) ?? { total: 0, done: 0 };
            return (
              <Pressable
                key={subject.idMateria}
                accessibilityRole="button"
                accessibilityLabel={`${subject.nome}, ${Math.round(percent)}% das tarefas`}
                onPress={() =>
                  navigation.navigate('SubjectDetail', {
                    subjectId: subject.idMateria,
                    nome: subject.nome,
                  })
                }
                style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.cardTop}>
                  <View style={styles.cardTitle}>
                    <AppText variant="titleMedium" numberOfLines={1}>
                      {subject.nome}
                    </AppText>
                    <AppText variant="bodySmall" color={colors.textMuted}>
                      {counts.done} de {counts.total} tarefas
                    </AppText>
                  </View>
                  <Badge
                    label={subject.ativa ? 'Ativa' : 'Inativa'}
                    tone={subject.ativa ? 'success' : 'muted'}
                  />
                  <Icon name="chevronRight" size={16} color={colors.primary} />
                </View>

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <AppText variant="labelSmall" color={colors.textMuted}>
                      Dificuldade
                    </AppText>
                    <DifficultyDots value={subject.dificuldade} />
                  </View>
                  <View style={styles.metaItemRight}>
                    <AppText variant="labelSmall" color={colors.textMuted}>
                      Progresso
                    </AppText>
                    <AppText variant="titleSmall">{Math.round(percent)}%</AppText>
                  </View>
                </View>

                <ProgressBar
                  value={percent}
                  height={8}
                  color={subject.ativa ? colors.primary : colors.outline}
                  trackColor={colors.outlineVariant}
                  accessibilityLabel={`Progresso de ${subject.nome}`}
                />
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

export function DifficultyDots({ value, size = 9 }: { value: number; size?: number }) {
  return (
    <View style={styles.dots}>
      {[1, 2, 3, 4, 5].map((level) => (
        <View
          key={level}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: level <= value ? colors.primary : colors.outlineVariant,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.md,
  },
  heading: {
    gap: 3,
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.outlineVariant,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cardTitle: {
    flex: 1,
    gap: 1,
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
  dots: {
    flexDirection: 'row',
    gap: 4,
  },
});
