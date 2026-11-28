/**
 * Regras do cronômetro de estudo, sem React, para poderem ser testadas sozinhas.
 *
 * Dois modos:
 * - livre: conta o tempo enquanto estiver rodando;
 * - pomodoro: alterna sozinho foco → pausa curta → foco… e, a cada N focos, uma
 *   pausa longa. Só o tempo de foco conta como estudo.
 *
 * O tempo é calculado pelo relógio (Date.now), não por contagem de "ticks". Assim,
 * se o app ficar em segundo plano, nada se perde, e as fases que terminaram nesse
 * meio-tempo são aplicadas de uma vez.
 */

export type TimerMode = 'livre' | 'pomodoro';
export type TimerStatus = 'parado' | 'rodando' | 'pausado';
export type PomodoroPhase = 'foco' | 'pausa' | 'pausaLonga';

export interface PomodoroConfig {
  focoMin: number;
  pausaMin: number;
  pausaLongaMin: number;
  /** Quantos focos até a pausa longa. */
  ciclos: number;
}

export const DEFAULT_POMODORO: PomodoroConfig = {
  focoMin: 25,
  pausaMin: 5,
  pausaLongaMin: 15,
  ciclos: 4,
};

export interface StudyTimer {
  modo: TimerMode;
  estado: TimerStatus;
  config: PomodoroConfig;
  fase: PomodoroPhase;
  /** Focos concluídos desde o início. */
  focosConcluidos: number;
  /** Tempo de estudo já fechado, em ms (não inclui o trecho atual). */
  estudoMs: number;
  /** Quando o trecho atual começou a rodar (só com estado "rodando"). */
  trechoDesde: number | null;
  /** Quanto falta para acabar a fase atual, em ms (pomodoro). */
  faseRestanteMs: number;
  /** Momento em que a fase atual acaba (pomodoro, rodando). */
  faseFimEm: number | null;
}

export const PHASE_LABEL: Record<PomodoroPhase, string> = {
  foco: 'Foco',
  pausa: 'Pausa curta',
  pausaLonga: 'Pausa longa',
};

const MINUTE = 60_000;

export function phaseDuration(phase: PomodoroPhase, config: PomodoroConfig): number {
  const minutes =
    phase === 'foco' ? config.focoMin : phase === 'pausa' ? config.pausaMin : config.pausaLongaMin;
  return Math.max(1, minutes) * MINUTE;
}

export function newTimer(
  mode: TimerMode = 'pomodoro',
  config: PomodoroConfig = DEFAULT_POMODORO,
): StudyTimer {
  return {
    modo: mode,
    estado: 'parado',
    config,
    fase: 'foco',
    focosConcluidos: 0,
    estudoMs: 0,
    trechoDesde: null,
    faseRestanteMs: phaseDuration('foco', config),
    faseFimEm: null,
  };
}

/** O trecho atual conta como estudo? (no pomodoro, só durante o foco) */
const countsAsStudy = (timer: StudyTimer): boolean =>
  timer.modo === 'livre' || timer.fase === 'foco';

export function startTimer(timer: StudyTimer, now: number): StudyTimer {
  if (timer.estado === 'rodando') return timer;
  return {
    ...timer,
    estado: 'rodando',
    trechoDesde: now,
    faseFimEm: timer.modo === 'pomodoro' ? now + timer.faseRestanteMs : null,
  };
}

export function pauseTimer(timer: StudyTimer, now: number): StudyTimer {
  if (timer.estado !== 'rodando') return timer;
  const current = advanceTimer(timer, now);
  return {
    ...current,
    estado: 'pausado',
    estudoMs:
      current.estudoMs +
      (countsAsStudy(current) && current.trechoDesde !== null ? now - current.trechoDesde : 0),
    trechoDesde: null,
    faseRestanteMs:
      current.faseFimEm !== null
        ? Math.max(0, current.faseFimEm - now)
        : current.faseRestanteMs,
    faseFimEm: null,
  };
}

function nextPhase(timer: StudyTimer): { fase: PomodoroPhase; focosConcluidos: number } {
  if (timer.fase !== 'foco') return { fase: 'foco', focosConcluidos: timer.focosConcluidos };
  const focos = timer.focosConcluidos + 1;
  return {
    fase: focos % Math.max(1, timer.config.ciclos) === 0 ? 'pausaLonga' : 'pausa',
    focosConcluidos: focos,
  };
}

/**
 * Aplica as trocas de fase que já deveriam ter acontecido até "agora".
 * Devolve quantas trocas houve, para a tela poder avisar o aluno.
 */
export function advanceTimer(timer: StudyTimer, now: number): StudyTimer & { trocas?: number } {
  if (timer.modo !== 'pomodoro' || timer.estado !== 'rodando' || timer.faseFimEm === null) {
    return timer;
  }
  let current = timer;
  let trocas = 0;
  while (current.faseFimEm !== null && current.faseFimEm <= now && trocas < 100) {
    const end = current.faseFimEm;
    const gain = countsAsStudy(current) && current.trechoDesde !== null ? end - current.trechoDesde : 0;
    const { fase, focosConcluidos } = nextPhase(current);
    const duration = phaseDuration(fase, current.config);
    current = {
      ...current,
      fase,
      focosConcluidos,
      estudoMs: current.estudoMs + gain,
      trechoDesde: end,
      faseFimEm: end + duration,
      faseRestanteMs: duration,
    };
    trocas += 1;
  }
  return trocas ? { ...current, trocas } : current;
}

/** Pula para a próxima fase (o foco interrompido conta o que já foi estudado). */
export function skipPhase(timer: StudyTimer, now: number): StudyTimer {
  if (timer.modo !== 'pomodoro') return timer;
  const current = advanceTimer(timer, now);
  const running = current.estado === 'rodando';
  const gain =
    running && countsAsStudy(current) && current.trechoDesde !== null ? now - current.trechoDesde : 0;
  const { fase, focosConcluidos } = nextPhase(current);
  const duration = phaseDuration(fase, current.config);
  return {
    ...current,
    fase,
    focosConcluidos,
    estudoMs: current.estudoMs + gain,
    trechoDesde: running ? now : null,
    faseRestanteMs: duration,
    faseFimEm: running ? now + duration : null,
  };
}

/** Tempo de estudo total até agora, em ms. */
export function studyTotalMs(timer: StudyTimer, now: number): number {
  const current = advanceTimer(timer, now);
  const chunk =
    current.estado === 'rodando' && countsAsStudy(current) && current.trechoDesde !== null
      ? now - current.trechoDesde
      : 0;
  return current.estudoMs + chunk;
}

/** Quanto falta para acabar a fase (pomodoro), em ms. */
export function remainingPhaseMs(timer: StudyTimer, now: number): number {
  const current = advanceTimer(timer, now);
  return current.faseFimEm !== null
    ? Math.max(0, current.faseFimEm - now)
    : current.faseRestanteMs;
}

/** Progresso da fase atual, de 0 a 1 (pomodoro). */
export function phaseProgress(timer: StudyTimer, now: number): number {
  if (timer.modo !== 'pomodoro') return 0;
  const current = advanceTimer(timer, now);
  const total = phaseDuration(current.fase, current.config);
  return Math.min(1, Math.max(0, 1 - remainingPhaseMs(current, now) / total));
}

/** Minutos a registrar: arredonda para o minuto mais próximo. */
export const minutesStudied = (ms: number): number => Math.round(ms / MINUTE);

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  const mmss = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  return hours ? `${hours}:${mmss}` : mmss;
}

/** Rótulo curto para indicadores ("Foco", "Pausa curta", "Cronômetro"). */
export function timerPhaseLabel(timer: StudyTimer, now: number): string {
  if (timer.modo === 'livre') return 'Cronômetro';
  return PHASE_LABEL[advanceTimer(timer, now).fase];
}
