import { useQuery } from '@tanstack/react-query';
import {
  agendaApi,
  desempenhoApi,
  materiasApi,
  notificacoesApi,
  progressoApi,
  relatoriosApi,
  tarefasApi,
  tempoApi,
  topicosApi,
  usuarioApi,
} from '../api/endpoints';
import { qk } from '../api/queryKeys';
import { useSession } from '../stores/session';

function useUserId(): number | undefined {
  return useSession((state) => state.usuario?.idUsuario);
}

export function useMe() {
  return useQuery({
    queryKey: qk.me,
    queryFn: usuarioApi.me,
    staleTime: 5 * 60_000,
  });
}

export function useMaterias() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.materias(uid ?? 0),
    queryFn: () => materiasApi.list(uid as number),
    enabled: Boolean(uid),
    staleTime: 60_000,
  });
}

export function useMateriasAtivas() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.materiasAtivas(uid ?? 0),
    queryFn: () => materiasApi.active(uid as number),
    enabled: Boolean(uid),
    staleTime: 60_000,
  });
}

export function useTopicos(materiaId: number) {
  return useQuery({
    queryKey: qk.topicos(materiaId),
    queryFn: () => topicosApi.list(materiaId),
    enabled: Number.isFinite(materiaId) && materiaId > 0,
    staleTime: 30_000,
  });
}

export function useTarefas() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.tarefas(uid ?? 0),
    queryFn: () => tarefasApi.list(uid as number),
    enabled: Boolean(uid),
    staleTime: 15_000,
  });
}

export function useTarefasPorMateria(materiaId: number) {
  return useQuery({
    queryKey: qk.tarefasPorMateria(materiaId),
    queryFn: () => tarefasApi.byMateria(materiaId),
    enabled: Number.isFinite(materiaId) && materiaId > 0,
    staleTime: 15_000,
  });
}

export function usePriorizadas() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.priorizadas(uid ?? 0),
    queryFn: () => tarefasApi.prioritized(uid as number),
    enabled: Boolean(uid),
    staleTime: 15_000,
  });
}

export function useAgenda() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.agenda(uid ?? 0),
    queryFn: () => agendaApi.list(uid as number),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}

export function useTempo() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.tempo(uid ?? 0),
    queryFn: () => tempoApi.list(uid as number),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}

export function useDesempenho(mes: number, ano: number) {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.desempenho(uid ?? 0, mes, ano),
    queryFn: () => desempenhoApi.list(uid as number, mes, ano),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}

export function useDesempenhoMateria(materiaId: number, mes: number, ano: number) {
  const uid = useUserId();
  return useQuery({
    queryKey: [...qk.desempenho(uid ?? 0, mes, ano), 'materia', materiaId],
    queryFn: () => desempenhoApi.byMateria(uid as number, materiaId, mes, ano),
    enabled: Boolean(uid) && materiaId > 0,
    staleTime: 30_000,
  });
}

export function useProgresso() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.progresso(uid ?? 0),
    queryFn: () => progressoApi.user(uid as number),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}

export function useProgressoMaterias() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.progressoMaterias(uid ?? 0),
    queryFn: () => progressoApi.bySubject(uid as number),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}

export function useNotificacaoDia() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.notificacaoDia(uid ?? 0),
    queryFn: () => notificacoesApi.day(uid as number),
    enabled: Boolean(uid),
    staleTime: 60_000,
  });
}

export function useProximas() {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.proximas(uid ?? 0),
    queryFn: () => notificacoesApi.upcoming(uid as number),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}

export function useRelatorioPeriodo(dataInicio: string, dataFim: string) {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.relatorioPeriodo(uid ?? 0, dataInicio, dataFim),
    queryFn: () => relatoriosApi.periodo(uid as number, dataInicio, dataFim),
    enabled: Boolean(uid) && Boolean(dataInicio) && Boolean(dataFim),
    staleTime: 30_000,
  });
}

export function useRelatorioMateria(materiaId: number, mesInicio: string, mesFim: string) {
  return useQuery({
    queryKey: qk.relatorioMateria(materiaId, mesInicio, mesFim),
    queryFn: () => relatoriosApi.materia(materiaId, mesInicio, mesFim),
    enabled: materiaId > 0,
    staleTime: 30_000,
  });
}

export function useRelatorioTempo(mes: number, ano: number) {
  const uid = useUserId();
  return useQuery({
    queryKey: qk.relatorioTempo(uid ?? 0, mes, ano),
    queryFn: () => relatoriosApi.tempo(uid as number, mes, ano),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}
