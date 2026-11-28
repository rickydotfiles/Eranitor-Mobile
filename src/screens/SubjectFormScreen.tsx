import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { TextField } from '../components/ui/TextField';
import {
  useCreateMateriaMutation,
  useDeleteMateriaMutation,
  useUpdateMateriaMutation,
} from '../hooks/mutations';
import { useMaterias } from '../hooks/queries';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Route = RouteProp<RootStackParamList, 'SubjectForm'>;

export function SubjectFormScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const subjectId = route.params?.subjectId;
  const editing = Boolean(subjectId);

  const materias = useMaterias();
  const subject = subjectId ? (materias.data ?? []).find((row) => row.idMateria === subjectId) : undefined;

  const createSubject = useCreateMateriaMutation();
  const updateSubject = useUpdateMateriaMutation();
  const deleteSubject = useDeleteMateriaMutation();

  const [nome, setNome] = useState('');
  const [dificuldade, setDificuldade] = useState(3);
  const [ativa, setAtiva] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (subject && !hydrated) {
      setNome(subject.nome);
      setDificuldade(subject.dificuldade);
      setAtiva(subject.ativa);
      setHydrated(true);
    }
  }, [subject, hydrated]);

  if (editing && materias.isLoading && !subject) {
    return (
      <Screen header={<AppHeader onBack={() => navigation.goBack()} />} contentContainerStyle={styles.content}>
        <Skeleton height={52} borderRadius={12} />
        <Skeleton height={100} borderRadius={12} />
      </Screen>
    );
  }

  if (editing && !materias.isLoading && !subject) {
    return (
      <Screen header={<AppHeader onBack={() => navigation.goBack()} />}>
        <ErrorState
          title="Matéria não encontrada"
          message="Ela pode ter sido excluída. Volte para a lista e tente novamente."
          onRetry={() => navigation.goBack()}
        />
      </Screen>
    );
  }

  const saving = createSubject.isPending || updateSubject.isPending;

  const save = async () => {
    setError(null);
    setFieldError(null);
    if (!nome.trim()) {
      setFieldError('Informe o nome da matéria.');
      return;
    }
    const payload = { nome: nome.trim(), ativa, dificuldade };
    try {
      if (subject) {
        await updateSubject.mutateAsync({ materiaId: subject.idMateria, payload });
      } else {
        await createSubject.mutateAsync(payload);
      }
      navigation.goBack();
    } catch (err) {
      setError(normalizeApiError(err).message);
    }
  };

  const confirmDelete = () => {
    if (!subject) return;
    Alert.alert(
      'Excluir matéria',
      `Deseja excluir “${subject.nome}”? Se houver tarefas, tópicos ou registros, o servidor pode recusar. Nesse caso, prefira desativar a matéria.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSubject.mutateAsync(subject.idMateria);
              navigation.goBack();
            } catch (err) {
              setError(normalizeApiError(err).message);
            }
          },
        },
      ],
    );
  };

  return (
    <Screen
      keyboard
      header={<AppHeader onBack={() => navigation.goBack()} />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.heading}>
        <AppText variant="headlineSmall">{editing ? 'Editar matéria' : 'Nova matéria'}</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          A dificuldade entra no cálculo de prioridade das tarefas e na distribuição de metas.
        </AppText>
      </View>

      {error ? <Banner tone="error" message={error} /> : null}

      <TextField
        label="Nome"
        required
        value={nome}
        onChangeText={(value) => {
          setNome(value);
          if (fieldError) setFieldError(null);
        }}
        placeholder="Exemplo: História"
        error={fieldError}
        autoCapitalize="words"
        onClear={() => setNome('')}
      />

      <View style={styles.section}>
        <AppText variant="titleMedium" color={colors.primary}>
          Dificuldade
        </AppText>
        <View style={styles.difficultyRow}>
          {[1, 2, 3, 4, 5].map((level) => {
            const selected = dificuldade === level;
            return (
              <Pressable
                key={level}
                accessibilityRole="button"
                accessibilityLabel={`Dificuldade ${level}`}
                accessibilityState={{ selected }}
                onPress={() => setDificuldade(level)}
                style={[styles.level, selected && styles.levelSelected]}
              >
                <AppText
                  variant="titleMedium"
                  color={selected ? colors.onPrimary : colors.primary}
                >
                  {level}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <AppText variant="bodySmall" color={colors.textMuted}>
          1 = fácil · 5 = difícil. Matérias difíceis ganham mais prioridade e mais horas sugeridas.
        </AppText>
      </View>

      <View style={styles.switchRow}>
        <View style={styles.switchText}>
          <AppText variant="titleMedium">Matéria ativa</AppText>
          <AppText variant="bodySmall" color={colors.textMuted}>
            Matérias inativas não entram na distribuição de metas e ficam fora da seleção rápida.
          </AppText>
        </View>
        <Switch
          value={ativa}
          onValueChange={setAtiva}
          trackColor={{ false: colors.outlineVariant, true: colors.secondary }}
          thumbColor={ativa ? colors.primary : colors.surface}
          accessibilityLabel="Matéria ativa"
        />
      </View>

      <Button
        title={editing ? 'Salvar alterações' : 'Criar matéria'}
        size="lg"
        fullWidth
        loading={saving}
        onPress={save}
        style={styles.save}
      />

      {editing ? (
        <Button
          title="Excluir matéria"
          variant="outline"
          icon="trash"
          fullWidth
          loading={deleteSubject.isPending}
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
  difficultyRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  level: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelSelected: {
    backgroundColor: colors.primary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  switchText: {
    flex: 1,
    gap: 3,
  },
  save: {
    marginTop: spacing.sm,
  },
  delete: {
    borderColor: colors.error,
  },
});
