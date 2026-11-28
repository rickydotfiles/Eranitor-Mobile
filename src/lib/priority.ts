import type { TarefaPriorizada } from '../api/types';
import { daysUntil } from './dates';

export type SignalTone = 'danger' | 'warning' | 'info' | 'purple' | 'success' | 'muted';

export interface PrioritySignal {
  label: string;
  tone: SignalTone;
}

/**
 * Mirrors PriorizacaoService so the UI can *explain* the score.
 * Never use this to reorder the server response (RN-P01/RN-P07).
 */
export function computePriorityScore(
  tarefa: Pick<TarefaPriorizada, 'concluida' | 'dataVencimento'>,
  dificuldade: number,
  progressoMateria: number,
  today = new Date(),
): number {
  const due = tarefa.dataVencimento;
  let atraso = 0;
  let urgencia = 0;

  if (due && !tarefa.concluida) {
    const [y, m, d] = due.slice(0, 10).split('-').map(Number);
    const dueDate = new Date(y, m - 1, d);
    const diff = Math.round(
      (dueDate.getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) /
        86_400_000,
    );
    atraso = Math.max(0, -diff);
    if (diff >= 0) {
      if (diff <= 3) urgencia = 3;
      else if (diff <= 7) urgencia = 2;
      else urgencia = 1;
    }
  }

  return atraso * 5 + urgencia * 3 + 2 * (dificuldade - 1) - (progressoMateria / 100) * 2;
}

/** At most two signals, ordered by urgency (agents.md §5.6). */
export function prioritySignals(
  tarefa: Pick<TarefaPriorizada, 'dataVencimento' | 'concluida'>,
  dificuldade = 1,
  progressoMateria = 0,
): PrioritySignal[] {
  const signals: PrioritySignal[] = [];
  const days = daysUntil(tarefa.dataVencimento);

  if (days < 0) {
    signals.push({
      label: `Atrasada há ${Math.abs(days)} dia${Math.abs(days) === 1 ? '' : 's'}`,
      tone: 'danger',
    });
  } else if (days === 0) {
    signals.push({ label: 'Vence hoje', tone: 'warning' });
  } else if (days <= 3) {
    signals.push({ label: `Vence em ${days} dia${days === 1 ? '' : 's'}`, tone: 'warning' });
  } else if (days <= 7) {
    signals.push({ label: 'Vence esta semana', tone: 'info' });
  }

  if (dificuldade >= 4) signals.push({ label: 'Matéria difícil', tone: 'purple' });
  if (progressoMateria < 30) signals.push({ label: 'Pouco explorada', tone: 'info' });
  else if (progressoMateria >= 70) signals.push({ label: 'Quase concluída', tone: 'success' });

  return signals.slice(0, 2);
}
