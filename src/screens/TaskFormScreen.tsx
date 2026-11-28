import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { TASK_COLORS } from '../api/types';
import { DateField } from '../components/DateField';
import { Icon } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { TextField } from '../components/ui/TextField';
import {
  useCreateTarefaMutation,
  useDeleteTarefaMutation,
  useUpdateTarefaMutation,
} from '../hooks/mutations';
import { useMaterias, useTarefas } from '../hooks/queries';
import { addDaysISO, todayISO } from '../lib/dates';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'TaskForm'>;

export function TaskFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const taskId = route.params?.taskId;
  const preselect = route.params?.materiaId;

  const tarefas = useTarefas();
  const materias = useMaterias();
  const createTask = useCreateTarefaMutation();
  const updateTask = useUpdateTarefaMutation();
  const deleteTask = useDeleteTarefaMutation();

  const task = taskId ? (tarefas.data ?? []).find((row) => row.idTarefa === taskId) : undefined;
  const editing = Boolean(taskId);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [dataVencimento, setDataVencimento] = useState(addDaysISO(todayISO(), 7));
  const [materiaId, setMateriaId] = useState<number | null>(preselect ?? null);
  const [cor, setCor] = useState<string>(TASK_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (task && !hydrated) {
      setTitulo(task.titulo);
      setDescricao(task.descricao ?? '');
      setDataVencimento(task.dataVencimento);
      setMateriaId(task.materiaId);
      setCor(task.cor || TASK_COLORS[0]);
      setHydrated(true);
    }
  }, [task, hydrated]);

  useEffect(() => {
    if (!editing && preselect && materiaId == null) setMateriaId(preselect);
  }, [editing, preselect, materiaId]);

  const subjects = materias.data ?? [];
  const activeSubjects = subjects.filter((subject) => subject.ativa);
  const saving = createTask.isPending || updateTask.isPending;

  if (editing && tarefas.isLoading && !task) {
    return (
      <Screen header={<AppHeader onBack={() => navigation.goBack()} />} contentContainerStyle={styles.content}>
        <Skeleton height={52} borderRadius={12} />
        <Skeleton height={120} borderRadius={12} />
        <Skeleton height={52} borderRadius={12} />
      </Screen>
    );
  }

  if (editing && !tarefas.isLoading && !task) {
    return (
      <Screen header={<AppHeader onBack={() => navigation.goBack()} />}>
        <ErrorState
          title="Tarefa não encontrada"
          message="Ela pode ter sido excluída em outro dispositivo. Volte para a lista e tente de novo."
          onRetry={() => navigation.goBack()}
        />
      </Screen>
    );
  }

  const save = async () => {
    setError(null);
    setFieldError(null);
    if (!titulo.trim()) {
      setFieldError('Dê um título para a tarefa.');
      return;
    }
    if (!materiaId) {
      setError('Escolha a matéria desta tarefa.');
      return;
    }
    const payload = {
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      dataVencimento,
      cor,
      materiaId,
    };
    try {
      if (task) {
        await updateTask.mutateAsync({ tarefaId: task.idTarefa, payload });
      } else {
        await createTask.mutateAsync({ materiaId, payload });
      }
      navigation.goBack();
    } catch (err) {
      setError(normalizeApiError(err).message);
    }
  };

  const confirmDelete = () => {
    if (!task) return;
    Alert.alert('Excluir tarefa', `Deseja excluir “${task.titulo}”?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask.mutateAsync(task.idTarefa);
            navigation.goBack();
          } catch (err) {
            setError(normalizeApiError(err).message);
          }
        },
      },
    ]);
  };

  return (
    <Screen
      keyboard
      header={<AppHeader onBack={() => navigation.goBack()} backLabel="Voltar para tarefas" />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.heading}>
        <AppText variant="headlineSmall">{editing ? 'Editar tarefa' : 'Nova tarefa'}</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {editing
            ? 'Atualize os dados e salve. A prioridade é recalculada pelo servidor.'
            : 'Defina prazo e matéria. A prioridade é calculada pelo servidor.'}
        </AppText>
      </View>

      {error ? <Banner tone="error" message={error} /> : null}

      <TextField
        label="Título"
        required
        value={titulo}
        onChangeText={(value) => {
          setTitulo(value);
          if (fieldError) setFieldError(null);
        }}
        placeholder="Exemplo: Revisar Revolução Industrial"
        error={fieldError}
        onClear={() => setTitulo('')}
      />

      <TextField
        label="Descrição"
        value={descricao}
        onChangeText={setDescricao}
        placeholder="O que precisa ser feito?"
        multiline
        helper="Opcional, mas ajuda a lembrar do contexto."
      />

      <DateField
        label="Data de vencimento"
        required
        value={dataVencimento}
        onChange={setDataVencimento}
        helper="Tarefas atrasadas ganham prioridade no cálculo do servidor."
      />

      <View style={styles.section}>
        <AppText variant="titleMedium" color={colors.primary}>
          Matéria <AppText color={colors.error}>*</AppText>
        </AppText>
        {subjects.length === 0 ? (
          <Banner
            tone="warning"
            message="Você precisa cadastrar uma matéria antes de criar tarefas."
            actionLabel="Cadastrar matéria"
            onAction={() => navigation.navigate('SubjectForm')}
          />
        ) : (
          <View style={styles.chips}>
            {(activeSubjects.length > 0 ? activeSubjects : subjects).map((subject) => (
              <Chip
                key={subject.idMateria}
                label={subject.nome}
                selected={materiaId === subject.idMateria}
                onPress={() => setMateriaId(subject.idMateria)}
              />
            ))}
          </View>
        )}
        {activeSubjects.length < subjects.length ? (
          <AppText variant="bodySmall" color={colors.textMuted}>
            Matérias inativas aparecem apenas na lista completa de matérias.
          </AppText>
        ) : null}
      </View>

      <View style={styles.section}>
        <AppText variant="titleMedium" color={colors.primary}>
          Cor
        </AppText>
        <View style={styles.colors}>
          {TASK_COLORS.map((color) => {
            const selected = cor === color;
            return (
              <Pressable
                key={color}
                accessibilityRole="button"
                accessibilityLabel={`Cor ${color}`}
                accessibilityState={{ selected }}
                onPress={() => setCor(color)}
                style={[
                  styles.swatch,
                  { backgroundColor: color },
                  selected && styles.swatchSelected,
                ]}
              >
                {selected ? <Icon name="check" size={18} color={colors.primary} strokeWidth={2.6} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <Button
        title={editing ? 'Salvar alterações' : 'Criar tarefa'}
        size="lg"
        fullWidth
        loading={saving}
        onPress={save}
        style={styles.save}
      />

      {editing ? (
        <Button
          title="Excluir tarefa"
          variant="outline"
          icon="trash"
          fullWidth
          loading={deleteTask.isPending}
          onPress={confirmDelete}
          style={styles.delete}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.xl,
  },
  heading: {
    gap: 4,
  },
  section: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colors: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchSelected: {
    borderColor: colors.primary,
  },
  save: {
    marginTop: spacing.sm,
  },
  delete: {
    borderColor: colors.error,
  },
});
