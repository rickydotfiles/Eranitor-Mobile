import type { UsuarioResponse } from './types';

export const qk = {
  me: ['me'] as const,
  materias: (uid: number) => ['materias', uid] as const,
  materiasAtivas: (uid: number) => ['materias', uid, 'ativas'] as const,
  topicos: (materiaId: number) => ['topicos', materiaId] as const,
  tarefas: (uid: number) => ['tarefas', uid] as const,
  tarefasPorMateria: (materiaId: number) => ['tarefas', 'materia', materiaId] as const,
  priorizadas: (uid: number) => ['tarefas', 'priorizadas', uid] as const,
  agenda: (uid: number) => ['agenda', uid] as const,
  tempo: (uid: number) => ['tempo', uid] as const,
  desempenho: (uid: number, mes: number, ano: number) => ['desempenho', uid, mes, ano] as const,
  progresso: (uid: number) => ['progresso', uid] as const,
  progressoMaterias: (uid: number) => ['progresso', uid, 'materias'] as const,
  notificacaoDia: (uid: number) => ['notificacoes', 'dia', uid] as const,
  proximas: (uid: number) => ['notificacoes', 'proximas', uid] as const,
  relatorioPeriodo: (uid: number, inicio: string, fim: string) =>
    ['relatorios', 'periodo', uid, inicio, fim] as const,
  relatorioMateria: (materiaId: number, inicio: string, fim: string) =>
    ['relatorios', 'materia', materiaId, inicio, fim] as const,
  relatorioTempo: (uid: number, mes: number, ano: number) => ['relatorios', 'tempo', uid, mes, ano] as const,
};

export type QueryKey = readonly unknown[];

export function invalidateUserData(
  queryClient: { invalidateQueries: (filters: { queryKey: QueryKey }) => Promise<void> },
  uid: number,
): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: qk.tarefas(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.priorizadas(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.progresso(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.progressoMaterias(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.notificacaoDia(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.proximas(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.materias(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.materiasAtivas(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.agenda(uid) }),
    queryClient.invalidateQueries({ queryKey: qk.tempo(uid) }),
    queryClient.invalidateQueries({ queryKey: ['desempenho', uid] }),
    queryClient.invalidateQueries({ queryKey: ['relatorios'] }),
  ]);
}

export type SessionUser = UsuarioResponse;
