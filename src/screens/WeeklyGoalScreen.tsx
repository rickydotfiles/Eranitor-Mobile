import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { normalizeApiError } from '../api/errors';
import { Icon } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useSetWeeklyGoalMutation } from '../hooks/mutations';
import { useMaterias } from '../hooks/queries';
import { distributeHours } from '../lib/distribution';
import { formatNumber } from '../lib/numbers';
import type { RootStackParamList } from '../navigation/types';
import { usePreferences } from '../stores/preferences';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MIN_HOURS = 2;
const MAX_HOURS = 168;
const QUICK = [5, 8, 10, 12, 15, 20];

export function WeeklyGoalScreen() {
  const navigation = useNavigation<Nav>();
  const current = usePreferences((state) => state.weeklyGoalHours);
  const goalSet = usePreferences((state) => state.weeklyGoalSet);

  const [hours, setHours] = useState(clampHours(current));
  const [success, setSuccess] = useState<string | null>(null);
  const [savingLocally, setSavingLocally] = useState(false);

  const materias = useMaterias();
  const setGoal = useSetWeeklyGoalMutation();

  const distribution = useMemo(
    () => distributeHours(hours, materias.data ?? []),
    [hours, materias.data],
  );

  const totalDistributed = distribution.reduce((acc, row) => acc + row.horasSugeridas, 0);

  const step = (delta: number) => {
    setHours((value) => clampHours(value + delta));
    setSuccess(null);
  };

  const save = async () => {
    setSuccess(null);
    setSavingLocally(true);
    try {
      await setGoal.mutateAsync(hours);
      setSuccess(`Meta de ${hours} h por semana salva.`);
    } catch (err) {
      // The server endpoint may be unavailable; the goal still lives on this
      // device so the dashboard and study screens keep working (RN-ME02).
      usePreferences.getState().setWeeklyGoal(hours);
      const normalized = normalizeApiError(err);
      setSuccess(
        `Meta de ${hours} h por semana salva neste dispositivo. ` +
          `Não foi possível sincronizar com o servidor agora (${normalized.message}).`,
      );
    } finally {
      setSavingLocally(false);
    }
  };

  return (
    <Screen
      header={<AppHeader onBack={() => navigation.goBack()} backLabel="Voltar para conta" />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.heading}>
        <AppText variant="headlineSmall">Meta semanal</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          Quantas horas você pretende estudar por semana. A meta mensal usada no painel é
          estimada a partir deste valor.
        </AppText>
      </View>

      <Card variant="dark" padding={spacing.xl} style={styles.hero}>
        <AppText variant="titleMedium" color={colors.secondary}>
          Meta atual
        </AppText>
        <View style={styles.heroValueRow}>
          <AppText style={styles.heroValue}>{hours}</AppText>
          <AppText style={styles.heroUnit} color={colors.onPrimary}>
            horas / semana
          </AppText>
        </View>
        <AppText variant="bodySmall" color={colors.secondary}>
          {goalSet
            ? `Aproximadamente ${formatNumber(hours * 4.33, 1)} h por mês.`
            : 'Nenhuma meta foi salva ainda — este é o valor sugerido.'}
        </AppText>
      </Card>

      <Card variant="cream" padding={spacing.lg} style={styles.stepperCard}>
        <AppText variant="titleMedium">Ajustar meta</AppText>
        <View style={styles.stepperRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Diminuir uma hora"
            accessibilityState={{ disabled: hours <= MIN_HOURS }}
            onPress={() => step(-1)}
            disabled={hours <= MIN_HOURS}
            style={({ pressed }) => [
              styles.stepButton,
              (hours <= MIN_HOURS || pressed) && { opacity: hours <= MIN_HOURS ? 0.35 : 0.7 },
            ]}
          >
            <Icon name="minus" size={24} color={colors.primary} strokeWidth={2.2} />
          </Pressable>

          <View style={styles.stepValue}>
            <AppText style={styles.stepNumber}>{hours}</AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              h / semana
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Aumentar uma hora"
            accessibilityState={{ disabled: hours >= MAX_HOURS }}
            onPress={() => step(1)}
            disabled={hours >= MAX_HOURS}
            style={({ pressed }) => [
              styles.stepButton,
              (hours >= MAX_HOURS || pressed) && { opacity: hours >= MAX_HOURS ? 0.35 : 0.7 },
            ]}
          >
            <Icon name="plus" size={24} color={colors.primary} strokeWidth={2.2} />
          </Pressable>
        </View>

        <ProgressBar
          value={((hours - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * 100}
          height={10}
          color={colors.primary}
          trackColor={colors.outlineVariant}
          accessibilityLabel={`Meta de ${hours} horas por semana`}
        />
        <View style={styles.rangeLabels}>
          <AppText variant="labelSmall" color={colors.textMuted}>
            {MIN_HOURS} h
          </AppText>
          <AppText variant="labelSmall" color={colors.textMuted}>
            {MAX_HOURS} h
          </AppText>
        </View>

        <View style={styles.quickRow}>
          {QUICK.map((value) => (
            <Chip
              key={value}
              label={`${value} h`}
              size="sm"
              selected={hours === value}
              onPress={() => {
                setHours(value);
                setSuccess(null);
              }}
            />
          ))}
        </View>
      </Card>

      <View style={styles.distributionHeader}>
        <AppText variant="titleMedium">Distribuição sugerida</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          {materias.data?.length
            ? 'Proporcional à dificuldade de cada matéria ativa.'
            : 'Cadastre matérias para ver a distribuição.'}
        </AppText>
      </View>

      {distribution.length === 0 ? (
        <Banner
          tone="neutral"
          icon="info"
          message="Sem matérias ativas, não há como distribuir a meta. Cadastre ou ative matérias para receber sugestões."
          actionLabel="Gerenciar matérias"
          onAction={() => navigation.navigate('Subjects')}
        />
      ) : (
        <Card variant="cream" padding={0} style={styles.distributionCard}>
          {distribution.map((row, index) => (
            <View
              key={row.materiaId}
              style={[styles.distributionRow, index < distribution.length - 1 && styles.divider]}
            >
              <View style={styles.distributionText}>
                <AppText variant="titleSmall" numberOfLines={1}>
                  {row.nomeMateria}
                </AppText>
                <AppText variant="bodySmall" color={colors.textMuted}>
                  Dificuldade {row.dificuldade} de 5
                </AppText>
              </View>
              <AppText variant="titleSmall" color={colors.primary}>
                {formatNumber(row.horasSugeridas, 0)} h
              </AppText>
            </View>
          ))}
          {totalDistributed !== hours ? (
            <View style={styles.distributionFooter}>
              <AppText variant="bodySmall" color={colors.textMuted}>
                A soma pode arredondar para {formatNumber(totalDistributed, 0)} h por causa do
                ajuste de resto do servidor.
              </AppText>
            </View>
          ) : null}
        </Card>
      )}

      {success ? <Banner tone="success" message={success} onClose={() => setSuccess(null)} /> : null}

      <Banner
        tone="neutral"
        icon="info"
        message="A API não expõe leitura da meta semanal. Por isso ela é guardada neste dispositivo e reenviada ao servidor ao salvar. Em outro aparelho, o valor pode não aparecer."
      />

      <Button
        title="Salvar meta"
        size="lg"
        fullWidth
        loading={savingLocally || setGoal.isPending}
        onPress={save}
        style={styles.save}
      />
    </Screen>
  );
}

function clampHours(value: number): number {
  if (!Number.isFinite(value)) return 10;
  return Math.min(MAX_HOURS, Math.max(MIN_HOURS, Math.round(value)));
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xs,
    gap: spacing.lg,
  },
  heading: {
    gap: 4,
  },
  hero: {
    gap: spacing.xs,
  },
  heroValueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  heroValue: {
    fontFamily: fontFamily.bold,
    fontSize: 56,
    lineHeight: 62,
    letterSpacing: -1,
    color: colors.onPrimary,
  },
  heroUnit: {
    fontFamily: fontFamily.medium,
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 8,
  },
  stepperCard: {
    gap: spacing.md,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.lg,
  },
  stepButton: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    flex: 1,
    alignItems: 'center',
    gap: 0,
  },
  stepNumber: {
    fontFamily: fontFamily.bold,
    fontSize: 40,
    lineHeight: 46,
    color: colors.primary,
    letterSpacing: -0.6,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -spacing.sm,
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  distributionHeader: {
    gap: 2,
  },
  distributionCard: {
    overflow: 'hidden',
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  distributionText: {
    flex: 1,
    gap: 1,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  distributionFooter: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  save: {
    marginTop: spacing.xs,
  },
});
