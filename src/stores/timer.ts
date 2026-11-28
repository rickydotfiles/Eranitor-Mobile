import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { StudyType } from '../api/types';
import {
  DEFAULT_POMODORO,
  newTimer,
  pauseTimer,
  phaseProgress,
  remainingPhaseMs,
  skipPhase,
  startTimer,
  studyTotalMs,
  timerPhaseLabel,
  type PomodoroConfig,
  type StudyTimer,
  type TimerMode,
} from '../lib/timer';

interface TimerState {
  timer: StudyTimer;
  materiaId: number;
  tipo: StudyType;
  /** Minutos aguardando confirmação depois de "Finalizar". */
  pendingMinutes: number | null;
  /** Dono do cronômetro salvo: ao trocar de usuário, o estado é descartado. */
  usuarioId: number | null;

  syncUser: (usuarioId: number | null) => void;
  setMode: (mode: TimerMode) => void;
  setConfig: (config: Partial<PomodoroConfig>) => void;
  chooseSubject: (materiaId: number) => void;
  chooseType: (tipo: StudyType) => void;
  start: () => void;
  pause: () => void;
  skip: () => void;
  /** Para o cronômetro e devolve os minutos medidos para confirmação. */
  finish: () => number | null;
  clearPending: () => void;
  discard: () => void;

  // Selectors that read the clock (kept here so screens stay dumb).
  studyMs: (now: number) => number;
  remainingMs: (now: number) => number;
  progress: (now: number) => number;
  phaseLabel: (now: number) => string;
  isActive: () => boolean;
  isRunning: () => boolean;
}

function clampConfig(config: Partial<PomodoroConfig>, current: PomodoroConfig): PomodoroConfig {
  const clean = (value: number | undefined, fallback: number, max: number) =>
    Math.min(max, Math.max(1, Math.round(Number(value) || fallback)));
  return {
    focoMin: clean(config.focoMin ?? current.focoMin, DEFAULT_POMODORO.focoMin, 180),
    pausaMin: clean(config.pausaMin ?? current.pausaMin, DEFAULT_POMODORO.pausaMin, 60),
    pausaLongaMin: clean(
      config.pausaLongaMin ?? current.pausaLongaMin,
      DEFAULT_POMODORO.pausaLongaMin,
      120,
    ),
    ciclos: clean(config.ciclos ?? current.ciclos, DEFAULT_POMODORO.ciclos, 12),
  };
}

export const useTimer = create<TimerState>()(
  persist(
    (set, get) => ({
      timer: newTimer(),
      materiaId: 0,
      tipo: 'EXERCICIO',
      pendingMinutes: null,
      usuarioId: null,

      syncUser: (usuarioId) => {
        const { usuarioId: saved, timer, pendingMinutes } = get();
        const active = timer.estado !== 'parado' || pendingMinutes !== null;
        if (saved !== null && saved !== usuarioId && active) {
          set({ timer: newTimer(timer.modo, timer.config), pendingMinutes: null });
        }
        if (saved !== usuarioId) set({ usuarioId });
      },

      setMode: (mode) => {
        const { timer } = get();
        if (timer.estado !== 'parado') return;
        set({ timer: newTimer(mode, timer.config) });
      },

      setConfig: (config) => {
        const { timer } = get();
        if (timer.estado !== 'parado') return;
        set({ timer: newTimer(timer.modo, clampConfig(config, timer.config)) });
      },

      chooseSubject: (materiaId) => set({ materiaId }),
      chooseType: (tipo) => set({ tipo }),

      start: () => set((state) => ({ timer: startTimer(state.timer, Date.now()) })),
      pause: () => set((state) => ({ timer: pauseTimer(state.timer, Date.now()) })),
      skip: () => set((state) => ({ timer: skipPhase(state.timer, Date.now()) })),

      finish: () => {
        const { timer } = get();
        const minutes = Math.round(studyTotalMs(timer, Date.now()) / 60_000);
        set({
          timer: newTimer(timer.modo, timer.config),
          pendingMinutes: minutes,
        });
        return minutes;
      },

      clearPending: () => set({ pendingMinutes: null }),

      discard: () =>
        set((state) => ({
          timer: newTimer(state.timer.modo, state.timer.config),
          pendingMinutes: null,
        })),

      studyMs: (now) => studyTotalMs(get().timer, now),
      remainingMs: (now) => remainingPhaseMs(get().timer, now),
      progress: (now) => phaseProgress(get().timer, now),
      phaseLabel: (now) => timerPhaseLabel(get().timer, now),
      isActive: () => get().timer.estado !== 'parado' || get().pendingMinutes !== null,
      isRunning: () => get().timer.estado === 'rodando',
    }),
    {
      name: 'eranitor.timer',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        timer: state.timer,
        materiaId: state.materiaId,
        tipo: state.tipo,
        pendingMinutes: state.pendingMinutes,
        usuarioId: state.usuarioId,
      }),
    },
  ),
);
