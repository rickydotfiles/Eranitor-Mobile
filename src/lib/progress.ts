import type { TarefaResponse } from '../api/types';

export function taskProgress(tarefas: TarefaResponse[]): number {
  if (tarefas.length === 0) return 0;
  const done = tarefas.filter((tarefa) => tarefa.concluida).length;
  return Math.round((done / tarefas.length) * 100);
}

export function taskCounts(tarefas: TarefaResponse[]) {
  const done = tarefas.filter((tarefa) => tarefa.concluida).length;
  return { total: tarefas.length, done, pending: tarefas.length - done };
}

export function normalizeProgressMap(map: Record<string, number> | null | undefined): Record<number, number> {
  const result: Record<number, number> = {};
  if (!map) return result;
  for (const [key, value] of Object.entries(map)) {
    const id = Number(key);
    if (Number.isFinite(id)) result[id] = value;
  }
  return result;
}
