import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Pressable,
  StyleSheet,
  Vibration,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { normalizeApiError } from '../api/errors';
import { STUDY_TYPES, type StudyType } from '../api/types';
import { Icon, type IconName } from '../components/Icon';
import { AppHeader } from '../components/layout/AppHeader';
import { Screen } from '../components/layout/Screen';
import { AppModal } from '../components/ui/AppModal';
import { AppText } from '../components/ui/AppText';
import { Banner } from '../components/ui/Banner';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { IconButton } from '../components/ui/IconButton';
import { ProgressBar } from '../components/ui/ProgressBar';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { TextField } from '../components/ui/TextField';
import { useRegisterStudyMutation } from '../hooks/mutations';
import { useMaterias } from '../hooks/queries';
import { formatMinutes } from '../lib/dates';
import {
  PHASE_LABEL,
  advanceTimer,
  formatClock,
  phaseProgress,
  remainingPhaseMs,
  studyTotalMs,
  timerPhaseLabel,
  type PomodoroPhase,
} from '../lib/timer';
import type { RootStackParamList } from '../navigation/types';
import { useSession } from '../stores/session';
import { useTimer } from '../stores/timer';
import { colors, radius, spacing } from '../theme/tokens';
import { fontFamily } from '../theme/typography';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const MODES = [
  { value: 'pomodoro' as const, label: 'Pomodoro', icon: 'timer' as IconName },
  { value: 'livre' as const, label: 'Livre', icon: 'clock' as IconName },
];

const TYPE_ICON: Record<StudyType, IconName> = {
  EXERCICIO: 'exercise',
  VIDEO: 'video',
  APOSTILA: 'book',
};

const CONFIG_FIELDS: { key: 'focoMin' | 'pausaMin' | 'pausaLongaMin' | 'ciclos'; label: string; helper: string }[] = [
  { key: 'focoMin', label: 'Foco (min)', helper: '1 a 180' },
  { key: 'pausaMin', label: 'Pausa curta (min)', helper: '1 a 60' },
  { key: 'pausaLongaMin', label: 'Pausa longa (min)', helper: '1 a 120' },
  { key: 'ciclos', label: 'Focos até a pausa longa', helper: '1 a 12' },
];

const PHASE_TIP: Record<PomodoroPhase, string> = {
  foco: 'Uma coisa de cada vez. A pausa vem sozinha.',
  pausa: 'Levante, alongue, beba água. O foco volta sozinho.',
  pausaLonga: 'Descanso maior. Você merece respirar um pouco.',
};

export function TimerScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const usuarioId = useSession((state) => state.usuario?.idUsuario ?? null);

  const timer = useTimer((state) => state.timer);
  const materiaId = useTimer((state) => state.materiaId);
  const tipo = useTimer((state) => state.tipo);
  const pendingMinutes = useTimer((state) => state.pendingMinutes);
  const syncUser = useTimer((state) => state.syncUser);

  const materias = useMaterias();
  const register = useRegisterStudyMutation();

  const [now, setNow] = useState(() => Date.now());
  const [focusMode, setFocusMode] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [minutes, setMinutes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [configDraft, setConfigDraft] = useState({
    focoMin: String(timer.config.focoMin),
    pausaMin: String(timer.config.pausaMin),
    pausaLongaMin: String(timer.config.pausaLongaMin),
    ciclos: String(timer.config.ciclos),
  });

  const subjects = useMemo(
    () => (materias.data ?? []).filter((subject) => subject.ativa),
    [materias.data],
  );
  const selectedSubject = subjects.find((subject) => subject.idMateria === materiaId);

  useEffect(() => {
    syncUser(usuarioId);
  }, [syncUser, usuarioId]);

  // Keep the clock fresh while a session is active. Time itself is computed
  // from timestamps, so leaving the screen (or locking the phone) loses nothing.
  const sessionActive = timer.estado !== 'parado' || pendingMinutes !== null;
  useEffect(() => {
    if (!sessionActive) return;
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, [sessionActive]);

  // Pick a valid subject when the list arrives or the current one is archived.
  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((subject) => subject.idMateria === materiaId)) {
      useTimer.getState().chooseSubject(subjects[0].idMateria);
    }
  }, [subjects, materiaId]);

  useEffect(() => {
    if (pendingMinutes !== null) setMinutes(String(pendingMinutes));
  }, [pendingMinutes]);

  // Announce and vibrate when Pomodoro moves to another phase on its own.
  const lastPhase = useRef<{ fase: string; focos: number } | null>(null);
  useEffect(() => {
    const current = advanceTimer(timer, now);
    const previous = lastPhase.current;
    lastPhase.current = { fase: current.fase, focos: current.focosConcluidos };
    if (!previous || current.modo !== 'pomodoro' || current.estado !== 'rodando') return;
    if (previous.fase === current.fase && previous.focos === current.focosConcluidos) return;
    Vibration.vibrate(140);
    AccessibilityInfo.announceForAccessibility?.(
      `${PHASE_LABEL[current.fase]}: ${PHASE_TIP[current.fase]}`,
    );
  }, [now, timer]);

  const running = timer.estado === 'rodando';
  const stopped = timer.estado === 'parado';
  const pomodoro = timer.modo === 'pomodoro';
  const advanced = advanceTimer(timer, now);
  const label = timerPhaseLabel(timer, now);
  const displayMs = pomodoro ? remainingPhaseMs(timer, now) : studyTotalMs(timer, now);
  const studiedMs = studyTotalMs(timer, now);
  const progress = phaseProgress(timer, now);
  const phase = advanced.fase;
  const focusCount = advanced.focosConcluidos;

  const start = () => {
    setError(null);
    setFeedback(null);
    if (subjects.length === 0) {
      setError('Cadastre uma matéria ativa antes de começar.');
      return;
    }
    if (!selectedSubject) useTimer.getState().chooseSubject(subjects[0].idMateria);
    useTimer.getState().start();
    setNow(Date.now());
  };

  const pause = () => {
    useTimer.getState().pause();
    setNow(Date.now());
  };

  const finish = () => {
    setError(null);
    setFeedback(null);
    const measured = useTimer.getState().finish();
    setNow(Date.now());
    setFocusMode(false);
    if (measured !== null) setMinutes(String(measured));
  };

  const discard = () => {
    Alert.alert('Descartar sessão', 'O tempo medido não será registrado. Continuar?', [
      { text: 'Voltar', style: 'cancel' },
      {
        text: 'Descartar',
        style: 'destructive',
        onPress: () => {
          useTimer.getState().discard();
          setMinutes('');
          setError(null);
          setFeedback('Sessão descartada. Nada foi registrado.');
        },
      },
    ]);
  };

  const confirm = async () => {
    setError(null);
    setFeedback(null);
    const value = Number.parseInt(minutes.replace(/[^0-9]/g, ''), 10);
    if (!Number.isFinite(value) || value < 1 || value > 1440) {
      setError('Informe entre 1 e 1.440 minutos.');
      return;
    }
    if (!selectedSubject) {
      setError('Escolha uma matéria ativa.');
      return;
    }
    try {
      await register.mutateAsync({ tipo, minutos: value, materiaId: selectedSubject.idMateria });
      useTimer.getState().clearPending();
      setFeedback(`${formatMinutes(value)} registrados em ${selectedSubject.nome}.`);
      setMinutes('');
      setFocusMode(false);
    } catch (err) {
      setError(normalizeApiError(err).message);
    }
  };

  const openConfig = () => {
    setConfigDraft({
      focoMin: String(timer.config.focoMin),
      pausaMin: String(timer.config.pausaMin),
      pausaLongaMin: String(timer.config.pausaLongaMin),
      ciclos: String(timer.config.ciclos),
    });
    setConfigOpen(true);
  };

  const saveConfig = () => {
    useTimer.getState().setConfig({
      focoMin: Number.parseInt(configDraft.focoMin, 10),
      pausaMin: Number.parseInt(configDraft.pausaMin, 10),
      pausaLongaMin: Number.parseInt(configDraft.pausaLongaMin, 10),
      ciclos: Number.parseInt(configDraft.ciclos, 10),
    });
    setConfigOpen(false);
  };

  const clockText = formatClock(displayMs);
  const studiedText = formatMinutes(Math.floor(studiedMs / 60_000));
  const subjectName = selectedSubject?.nome ?? 'Sessão de estudo';
  const cycleCount = Math.max(1, timer.config.ciclos);

  if (focusMode) {
    return (
      <View
        style={[
          styles.focusRoot,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <StatusBar style="light" />
        <View style={styles.focusTop}>
          <AppText variant="labelLarge" color={colors.secondary} numberOfLines={1} style={styles.focusSubject}>
            {subjectName}
          </AppText>
          <IconButton
            name="minimize"
            accessibilityLabel="Sair do modo foco"
            color={colors.onPrimary}
            onPress={() => setFocusMode(false)}
          />
        </View>

        <View style={styles.focusCenter}>
          <View style={[styles.focusRing, pomodoro && phase !== 'foco' && styles.focusRingPause]}>
            <AppText variant="labelMedium" color={colors.secondary} style={styles.focusPhase}>
              {label.toUpperCase()}
              {pomodoro ? ` · ${focusCount}/${cycleCount} FOCOS` : ''}
            </AppText>
            <AppText style={styles.focusClock} color={colors.onPrimary}>
              {clockText}
            </AppText>
            <AppText variant="bodySmall" color={colors.secondary}>
              Estudado: {studiedText}
            </AppText>
            {pomodoro ? (
              <ProgressBar
                value={progress * 100}
                height={6}
                color={colors.secondary}
                trackColor={colors.primaryContainer}
                style={styles.focusBar}
                accessibilityLabel={`${Math.round(progress * 100)}% da fase`}
              />
            ) : null}
          </View>
          <AppText variant="bodyMedium" color={colors.secondary} align="center" style={styles.focusTip}>
            {pomodoro ? PHASE_TIP[phase] : 'Foco no que importa. O tempo está sendo contado.'}
          </AppText>
        </View>

        <View style={styles.focusControls}>
          {error ? <Banner tone="error" message={error} /> : null}
          <View style={styles.focusDock}>
            <Button
              title={running ? 'Pausar' : stopped ? 'Iniciar' : 'Retomar'}
              icon={running ? 'pause' : 'play'}
              size="lg"
              fullWidth
              onPress={running ? pause : start}
            />
            <View style={styles.focusSecondary}>
              {pomodoro && !stopped ? (
                <Button
                  title="Pular fase"
                  variant="ghost"
                  icon="skip"
                  onPress={() => {
                    useTimer.getState().skip();
                    setNow(Date.now());
                  }}
                  style={styles.focusGhost}
                />
              ) : null}
              {!stopped ? (
                <Button
                  title="Finalizar"
                  variant="ghost"
                  icon="stop"
                  onPress={finish}
                  style={styles.focusGhost}
                />
              ) : null}
            </View>
          </View>
        </View>
      </View>
    );
  }

  const confirmCard =
    pendingMinutes !== null ? (
      <Card variant="cream" padding={spacing.xl} style={styles.confirmCard}>
        <View style={styles.confirmIcon}>
          <Icon name="check" size={26} color={colors.onPrimary} strokeWidth={2.4} />
        </View>
        <AppText variant="titleLarge">Sessão finalizada</AppText>
        {pendingMinutes >= 1 ? (
          <>
            <AppText variant="bodyMedium" color={colors.textMuted}>
              Confira o tempo medido antes de registrar.
            </AppText>
            <TextField
              label="Minutos estudados"
              value={minutes}
              onChangeText={(value) => setMinutes(value.replace(/[^0-9]/g, ''))}
              keyboardType="number-pad"
              placeholder="Ex.: 25"
              containerStyle={styles.confirmField}
            />
            <View style={styles.subjectChips}>
              {subjects.map((subject) => (
                <Chip
                  key={subject.idMateria}
                  label={subject.nome}
                  selected={materiaId === subject.idMateria}
                  onPress={() => useTimer.getState().chooseSubject(subject.idMateria)}
                />
              ))}
            </View>
            <SegmentedControl
              options={STUDY_TYPES.map((entry) => ({
                value: entry.value,
                label: entry.label,
                icon: TYPE_ICON[entry.value],
              }))}
              value={tipo}
              onChange={(value) => useTimer.getState().chooseType(value)}
              compact
            />
            {error ? <Banner tone="error" message={error} /> : null}
            {feedback ? <Banner tone="success" message={feedback} onClose={() => setFeedback(null)} /> : null}
            <View style={styles.confirmActions}>
              <Button
                title="Registrar tempo"
                icon="check"
                size="lg"
                loading={register.isPending}
                onPress={confirm}
                style={styles.confirmPrimary}
              />
              <Button title="Descartar" variant="ghost" size="lg" onPress={discard} />
            </View>
          </>
        ) : (
          <>
            <AppText variant="bodyMedium" color={colors.textMuted}>
              A sessão teve menos de 1 minuto de estudo, então não há o que registrar.
            </AppText>
            <Button
              title="Ok"
              size="lg"
              onPress={() => {
                useTimer.getState().discard();
                setFeedback(null);
              }}
            />
          </>
        )}
      </Card>
    ) : (
      <Card variant="dark" padding={0} style={styles.clockCard}>
        <View style={styles.clockTop}>
          <View style={styles.clockModeWrap}>
            <SegmentedControl
              options={MODES}
              value={timer.modo}
              onChange={(mode) => useTimer.getState().setMode(mode)}
              compact
            />
          </View>
          <IconButton
            name="maximize"
            accessibilityLabel="Abrir modo foco"
            color={colors.onPrimary}
            onPress={() => setFocusMode(true)}
          />
        </View>

        <View style={[styles.clockFace, pomodoro && phase !== 'foco' && styles.clockFacePause]}>
          <View style={styles.phasePill}>
            <AppText variant="labelMedium" color={colors.primary} style={styles.phasePillText}>
              {label.toUpperCase()}
              {pomodoro ? ` · ${focusCount}/${cycleCount} FOCOS` : ''}
            </AppText>
          </View>
          <AppText style={styles.clock} color={colors.onPrimary} accessibilityRole="timer">
            {clockText}
          </AppText>
          <AppText variant="bodySmall" color={colors.secondary}>
            Estudado: {studiedText}
          </AppText>
          {pomodoro ? (
            <View style={styles.clockBar}>
              <ProgressBar
                value={progress * 100}
                height={8}
                color={colors.secondary}
                trackColor={colors.primaryContainer}
                accessibilityLabel={`${Math.round(progress * 100)}% da fase`}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.clockBody}>
          <View style={styles.subjectBlock}>
            <AppText variant="titleMedium" color={colors.primary}>
              Matéria
            </AppText>
            {subjects.length === 0 ? (
              <Banner
                tone="warning"
                message="Ative ou cadastre uma matéria para usar o cronômetro."
                actionLabel="Gerenciar matérias"
                onAction={() => navigation.navigate('Subjects')}
              />
            ) : (
              <View style={styles.subjectChips}>
                {subjects.map((subject) => (
                  <Chip
                    key={subject.idMateria}
                    label={subject.nome}
                    selected={materiaId === subject.idMateria}
                    onPress={() => useTimer.getState().chooseSubject(subject.idMateria)}
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.typeBlock}>
            <AppText variant="titleMedium" color={colors.primary}>
              Tipo de estudo
            </AppText>
            <SegmentedControl
              options={STUDY_TYPES.map((entry) => ({
                value: entry.value,
                label: entry.label,
                icon: TYPE_ICON[entry.value],
              }))}
              value={tipo}
              onChange={(value) => useTimer.getState().chooseType(value)}
              compact
            />
          </View>

          <View style={styles.mainControls}>
            <Button
              title={running ? 'Pausar' : stopped ? 'Iniciar' : 'Retomar'}
              icon={running ? 'pause' : 'play'}
              size="lg"
              onPress={running ? pause : start}
              style={styles.mainButton}
            />
            {pomodoro && !stopped ? (
              <Button
                title="Pular"
                variant="ghost"
                icon="skip"
                onPress={() => {
                  useTimer.getState().skip();
                  setNow(Date.now());
                }}
                style={styles.sideButton}
              />
            ) : null}
            {!stopped ? (
              <Button
                title="Finalizar"
                variant="ghost"
                icon="stop"
                onPress={finish}
                style={styles.sideButton}
              />
            ) : null}
          </View>

          {stopped && pomodoro ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ajustar tempos do pomodoro"
              onPress={openConfig}
              style={({ pressed }) => [styles.configLink, pressed && { opacity: 0.7 }]}
            >
              <Icon name="settings" size={16} color={colors.primary} />
              <AppText variant="labelLarge" color={colors.primary}>
                Ajustar tempos ({timer.config.focoMin}/{timer.config.pausaMin}/
                {timer.config.pausaLongaMin} min)
              </AppText>
            </Pressable>
          ) : null}
        </View>
      </Card>
    );

  return (
    <Screen
      header={<AppHeader onBack={() => navigation.goBack()} backLabel="Voltar" />}
      contentContainerStyle={styles.content}
    >
      <View style={styles.heading}>
        <AppText variant="headlineSmall">Cronômetro</AppText>
        <AppText variant="bodySmall" color={colors.textMuted}>
          Estude com o relógio e registre o tempo no final. Escolha o modo Pomodoro ou Livre.
        </AppText>
      </View>

      {error && pendingMinutes === null ? <Banner tone="error" message={error} /> : null}
      {feedback && pendingMinutes === null ? (
        <Banner tone="success" message={feedback} onClose={() => setFeedback(null)} />
      ) : null}

      {confirmCard}

      {pendingMinutes === null ? (
        <>
          <Card variant="cream" padding={spacing.lg} style={styles.infoCard}>
            <View style={styles.infoRow}>
              <Icon name={pomodoro ? 'timer' : 'clock'} size={20} color={colors.primary} />
              <View style={styles.infoText}>
                <AppText variant="titleSmall">
                  {pomodoro ? 'Foco com pausas automáticas' : 'Tempo livre'}
                </AppText>
                <AppText variant="bodySmall" color={colors.textMuted}>
                  {pomodoro
                    ? 'Só o tempo de foco conta como estudo. A cada ciclo, uma pausa longa.'
                    : 'O relógio conta enquanto estiver rodando. Pause quando precisar.'}
                </AppText>
              </View>
            </View>
            <Banner
              tone="neutral"
              icon="info"
              message="O tempo é contado mesmo se você sair desta tela. Ao finalizar, confirme os minutos para salvar no servidor."
            />
          </Card>

          <Card variant="outlined" padding={spacing.lg} style={styles.nextCard}>
            <AppText variant="titleMedium">Depois de registrar</AppText>
            <AppText variant="bodySmall" color={colors.textMuted}>
              O registro entra no mês atual e aparece em Tempo de estudo, Porcentagem e Desempenho.
            </AppText>
            <Button
              title="Ver tempo de estudo"
              variant="ghost"
              size="sm"
              icon="chart"
              onPress={() => navigation.navigate('StudyTime')}
            />
          </Card>
        </>
      ) : null}

      <AppModal
        visible={configOpen}
        onClose={() => setConfigOpen(false)}
        title="Tempos do Pomodoro"
        subtitle="Usados na próxima sessão"
        footer={
          <>
            <Button title="Cancelar" variant="ghost" size="sm" onPress={() => setConfigOpen(false)} />
            <Button title="Salvar" size="sm" onPress={saveConfig} />
          </>
        }
      >
        {CONFIG_FIELDS.map((field) => (
          <TextField
            key={field.key}
            label={field.label}
            value={configDraft[field.key]}
            onChangeText={(value) =>
              setConfigDraft((current) => ({
                ...current,
                [field.key]: value.replace(/[^0-9]/g, ''),
              }))
            }
            keyboardType="number-pad"
            helper={field.helper}
          />
        ))}
      </AppModal>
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
  clockCard: {
    overflow: 'hidden',
  },
  clockTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  clockModeWrap: {
    flex: 1,
  },
  clockFace: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    borderRadius: radius.xxl,
    backgroundColor: colors.primaryContainer,
  },
  clockFacePause: {
    backgroundColor: '#16352A',
  },
  phasePill: {
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginBottom: spacing.sm,
  },
  phasePillText: {
    fontFamily: fontFamily.bold,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  clock: {
    fontFamily: fontFamily.bold,
    fontSize: 64,
    lineHeight: 72,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
  },
  clockBar: {
    width: '100%',
    marginTop: spacing.md,
  },
  clockBody: {
    gap: spacing.lg,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
  },
  subjectBlock: {
    gap: spacing.sm,
  },
  typeBlock: {
    gap: spacing.sm,
  },
  subjectChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  mainControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  mainButton: {
    flex: 1,
    alignSelf: 'stretch',
  },
  sideButton: {
    paddingHorizontal: 0,
  },
  configLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    alignSelf: 'flex-start',
    paddingVertical: spacing.xs,
  },
  confirmCard: {
    gap: spacing.md,
  },
  confirmIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmField: {
    marginTop: spacing.sm,
  },
  confirmActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  confirmPrimary: {
    flex: 1,
    alignSelf: 'stretch',
  },
  infoCard: {
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  infoText: {
    flex: 1,
    gap: 2,
  },
  nextCard: {
    gap: spacing.sm,
  },
  focusRoot: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
  },
  focusTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  focusSubject: {
    flex: 1,
  },
  focusCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxl,
  },
  focusRing: {
    width: 280,
    height: 280,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
  },
  focusRingPause: {
    borderColor: '#2FBF71',
  },
  focusPhase: {
    fontFamily: fontFamily.bold,
    letterSpacing: 1,
  },
  focusClock: {
    fontFamily: fontFamily.bold,
    fontSize: 56,
    lineHeight: 64,
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  focusBar: {
    width: '80%',
    marginTop: spacing.sm,
  },
  focusTip: {
    maxWidth: 280,
  },
  focusControls: {
    gap: spacing.sm,
  },
  focusDock: {
    gap: spacing.sm,
    backgroundColor: colors.background,
    borderRadius: radius.xxl,
    padding: spacing.md,
  },
  focusSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  focusGhost: {
    alignSelf: 'center',
  },
});
