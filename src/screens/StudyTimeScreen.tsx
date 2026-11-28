import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { STUDY_TYPES, type StudyType } from '../api/types';
import { Icon, type IconName } from '../components/Icon';
import { StudyTimerCard } from '../components/StudyTimerCard';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { TextField } from '../components/ui/TextField';
import { useRegisterStudyMutation } from '../hooks/mutations';
import { useMaterias, useTempo } from '../hooks/queries';
import { formatMinutes, formatMonthYear } from '../lib/dates';
import type { RootStackParamList } from '../navigation/types';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const TYPE_ICON: Record<StudyType, IconName> = {
  EXERCICIO: 'exercise',
  VIDEO: 'video',
  APOSTILA: 'book',
};

const TYPE_LABEL: Record<StudyType, string> = {
  EXERCICIO: 'Exercícios',
  VIDEO: 'Vídeos',
  APOSTILA: 'Apostilas',
};

const QUICK_MINUTES = [15, 30, 45, 60, 90];

export function StudyTimeScreen() {
  const navigation = useNavigation<Nav>();
  const now = new Date();
  const mes = now.getMonth() + 1;
  const ano = now.getFullYear();

  const [tipo, setTipo] = useState<StudyType>('EXERCICIO');
  const [minutes, setMinutes] = useState('30');
  const [materiaId, setMateriaId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const materias = useMaterias();
  const tempo = useTempo();
  const register = useRegisterStudyMutation();

  const subjects = (materias.data ?? []).filter((subject) => subject.ativa);
  const subjectMap = useMemo(() => {
    const map = new Map<number, string>();
    for (const subject of materias.data ?? []) map.set(subject.idMateria, subject.nome);
    return map;
  }, [materias.data]);

  const selectedSubject = materiaId ? subjectMap.get(materiaId) : undefined;
  const parsedMinutes = Number.parseInt(minutes.replace(/[^0-9]/g, ''), 10);

  const monthRows = (tempo.data ?? [])
    .filter((row) => row.mes === mes && row.ano === ano)
    .sort((a, b) => b.id - a.id);

  const totals = useMemo(() => {
    let exercise = 0;
    let video = 0;
    let apostila = 0;
    for (const row of monthRows) {
      exercise += row.minutosAtividade;
      video += row.minutosVideo;
      apostila += row.minutosApostila;
    }
    return { exercise, video, apostila, total: exercise + video + apostila };
  }, [monthRows]);

  const save = async () => {
    setError(null);
    setSuccess(null);
    if (!Number.isFinite(parsedMinutes) || parsedMinutes <= 0) {
      setError('Informe uma quantidade de minutos maior que zero.');
      return;
    }
    if (!materiaId) {
      setError('Escolha a matéria do registro.');
      return;
    }
    try {
      await register.mutateAsync({ tipo, minutos: parsedMinutes, materiaId });
      setSuccess(
        `${formatMinutes(parsedMinutes)} de ${TYPE_LABEL[tipo].toLowerCase()} em ${
          selectedSubject ?? 'matéria'
        } registrados.`,
      );
    } catch (err) {
      setError(normalizeApiError(err).message);
    }
  };

  const header = <AppHeader onMenu={() => navigation.navigate('Menu')} />;

  return (
    <Screen header={header} contentContainerStyle={styles.content}>
      <View style={styles.heading}>
        <AppText variant="headlineSmall">Tempo de estudo</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {formatMonthYear(mes, ano)}
        </AppText>
      </View>

      <StudyTimerCard alwaysShow />

      <Card variant="dark" padding={spacing.xl} style={styles.summary}>
        <AppText variant="titleMedium" color={colors.onPrimary}>
          Total do mês
        </AppText>
        <AppText style={styles.summaryValue}>{formatMinutes(totals.total)}</AppText>
        <View style={styles.summaryRow}>
          {STUDY_TYPES.map((type) => (
            <View key={type.value} style={styles.summaryItem}>
              <Icon name={TYPE_ICON[type.value]} size={16} color={colors.secondary} />
              <AppText variant="labelSmall" color={colors.secondary}>
                {type.label}
              </AppText>
              <AppText variant="titleSmall" color={colors.onPrimary}>
                {formatMinutes(
                  type.value === 'EXERCICIO'
                    ? totals.exercise
                    : type.value === 'VIDEO'
                      ? totals.video
                      : totals.apostila,
                )}
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card variant="cream" padding={spacing.lg} style={styles.formCard}>
        <AppText variant="titleMedium">Registrar estudo</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          O servidor lança o registro no mês atual. Não é possível informar uma data retroativa.
        </AppText>

        <SegmentedControl
          options={STUDY_TYPES.map((type) => ({
            value: type.value,
            label: type.label,
            icon: TYPE_ICON[type.value],
          }))}
          value={tipo}
          onChange={setTipo}
          compact
        />

        <TextField
          label="Minutos"
          value={minutes}
          onChangeText={(value) => setMinutes(value.replace(/[^0-9]/g, ''))}
          keyboardType="number-pad"
          placeholder="30"
          helper="Informe um número inteiro de minutos."
        />

        <View style={styles.quickRow}>
          {QUICK_MINUTES.map((value) => (
            <Chip
              key={value}
              label={`${value} min`}
              size="sm"
              selected={parsedMinutes === value}
              onPress={() => setMinutes(String(value))}
            />
          ))}
        </View>

        <View style={styles.subjectBlock}>
          <AppText variant="titleMedium" color={colors.primary}>
            Matéria
          </AppText>
          {subjects.length === 0 ? (
            <Banner
              tone="warning"
              message="Ative ou cadastre uma matéria para registrar tempo de estudo."
              actionLabel="Gerenciar matérias"
              onAction={() => navigation.navigate('Subjects')}
            />
          ) : (
            <View style={styles.chips}>
              {subjects.map((subject) => (
                <Chip
                  key={subject.idMateria}
                  label={subject.nome}
                  selected={materiaId === subject.idMateria}
                  onPress={() => setMateriaId(subject.idMateria)}
                />
              ))}
            </View>
          )}
        </View>

        {error ? <Banner tone="error" message={error} /> : null}
        {success ? <Banner tone="success" message={success} onClose={() => setSuccess(null)} /> : null}

        <Button
          title={
            parsedMinutes > 0
              ? `Registrar ${formatMinutes(parsedMinutes)}`
              : 'Registrar estudo'
          }
          icon="timer"
          fullWidth
          size="lg"
          loading={register.isPending}
          onPress={save}
          disabled={subjects.length === 0}
        />
      </Card>

      <View style={styles.sectionHeader}>
        <AppText variant="titleMedium">Registros do mês</AppText>
        <Button
          title="Ver total"
          variant="ghost"
          size="sm"
          icon="chart"
          onPress={() => navigation.navigate('StudyTotal')}
        />
      </View>

      {monthRows.length === 0 ? (
        <EmptyState
          icon="timer"
          title="Nenhum registro neste mês"
          message="Comece registrando alguns minutos de estudo para acompanhar sua evolução."
          compact
        />
      ) : (
        <View style={styles.records}>
          {monthRows.slice(0, 12).map((row) => {
            const type: StudyType =
              row.minutosAtividade > 0 ? 'EXERCICIO' : row.minutosVideo > 0 ? 'VIDEO' : 'APOSTILA';
            const minutesValue =
              type === 'EXERCICIO'
                ? row.minutosAtividade
                : type === 'VIDEO'
                  ? row.minutosVideo
                  : row.minutosApostila;
            return (
              <View key={row.id} style={styles.record}>
                <View style={styles.recordIcon}>
                  <Icon name={TYPE_ICON[type]} size={18} color={colors.primary} />
                </View>
                <View style={styles.recordText}>
                  <AppText variant="titleSmall" numberOfLines={1}>
                    {subjectMap.get(row.materiaId) ?? 'Matéria'}
                  </AppText>
                  <AppText variant="bodySmall" color={colors.textMuted}>
                    {TYPE_LABEL[type]} · {formatMonthYear(row.mes, row.ano)}
                  </AppText>
                </View>
                <AppText variant="titleSmall" color={colors.primary}>
                  {formatMinutes(minutesValue)}
                </AppText>
              </View>
            );
          })}
        </View>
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
    gap: 2,
  },
  summary: {
    gap: spacing.xs,
  },
  summaryValue: {
    fontFamily: fontFamily.bold,
    fontSize: 42,
    lineHeight: 50,
    color: colors.onPrimary,
    letterSpacing: -0.6,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  summaryItem: {
    flex: 1,
    gap: 3,
  },
  formCard: {
    gap: spacing.md,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  subjectBlock: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  records: {
    gap: spacing.sm,
  },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  recordIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordText: {
    flex: 1,
    gap: 1,
  },
});
