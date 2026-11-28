import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import {
  agendaApi,
  authApi,
  desempenhoApi,
  materiasApi,
  metaApi,
  tarefasApi,
  tempoApi,
  topicosApi,
  usuarioApi,
  type EmailPayload,
  type PasswordPayload,
  type ProfilePayload,
} from '../api/endpoints';
import { qk } from '../api/queryKeys';
import type {
  AgendaPayload,
  LoginPayload,
  MateriaPayload,
  RegisterPayload,
  TarefaPayload,
  TarefaResponse,
  TempoEstudoPayload,
} from '../api/types';
import { usePreferences } from '../stores/preferences';
import { useSession } from '../stores/session';

function currentUserId(): number {
  const id = useSession.getState().usuario?.idUsuario;
  if (!id) throw new Error('Sessão não encontrada.');
  return id;
}

function invalidate(queryClient: QueryClient, keys: unknown[][]): void {
  for (const queryKey of keys) {
    void queryClient.invalidateQueries({ queryKey });
  }
}

const TASK_KEYS = [
  ['tarefas'],
  ['progresso'],
  ['notificacoes'],
];

const SUBJECT_KEYS = [
  ['materias'],
  ['progresso'],
  ['tarefas'],
  ['desempenho'],
];

export function useLoginMutation() {
  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: async (response) => {
      await useSession.getState().signIn(response);
    },
  });
}

export function useRegisterMutation() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authApi.register(payload),
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ email, payload }: { email: string; payload: ProfilePayload }) =>
      usuarioApi.updatePerfil(email, payload),
    onSuccess: async (usuario) => {
      await useSession.getState().updateUsuario(usuario);
      void queryClient.invalidateQueries({ queryKey: qk.me });
    },
  });
}

export function useChangeEmailMutation() {
  return useMutation({
    mutationFn: ({ emailAtual, payload }: { emailAtual: string; payload: EmailPayload }) =>
      usuarioApi.changeEmail(emailAtual, payload),
    onSuccess: async () => {
      await useSession.getState().signOut();
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: ({ usuarioId, payload }: { usuarioId: number; payload: PasswordPayload }) =>
      usuarioApi.changePassword(usuarioId, payload),
  });
}

export function useCreateMateriaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: MateriaPayload) => materiasApi.create(currentUserId(), payload),
    onSuccess: () => invalidate(queryClient, SUBJECT_KEYS),
  });
}

export function useUpdateMateriaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ materiaId, payload }: { materiaId: number; payload: MateriaPayload }) =>
      materiasApi.update(materiaId, currentUserId(), payload),
    onSuccess: () => invalidate(queryClient, SUBJECT_KEYS),
  });
}

export function useDeleteMateriaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (materiaId: number) => materiasApi.remove(materiaId),
    onSuccess: () => invalidate(queryClient, SUBJECT_KEYS),
  });
}

export function useCreateTopicoMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ materiaId, nome }: { materiaId: number; nome: string }) =>
      topicosApi.create(materiaId, nome),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.topicos(variables.materiaId) });
      void queryClient.invalidateQueries({ queryKey: ['materias'] });
    },
  });
}

export function useUpdateTopicoMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      topicoId,
      materiaId,
      nome,
      concluido,
    }: {
      topicoId: number;
      materiaId: number;
      nome: string;
      concluido: boolean;
    }) => topicosApi.update(topicoId, materiaId, { nome, concluido }),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.topicos(variables.materiaId) });
    },
  });
}

export function useCompleteTopicoMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ topicoId }: { topicoId: number; materiaId: number }) =>
      topicosApi.complete(topicoId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.topicos(variables.materiaId) });
    },
  });
}

export function useDeleteTopicoMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ topicoId }: { topicoId: number; materiaId: number }) => topicosApi.remove(topicoId),
    onSuccess: (_data, variables) => {
      void queryClient.invalidateQueries({ queryKey: qk.topicos(variables.materiaId) });
    },
  });
}

export function useCreateTarefaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ materiaId, payload }: { materiaId: number; payload: TarefaPayload }) =>
      tarefasApi.create(currentUserId(), materiaId, payload),
    onSuccess: () => invalidate(queryClient, TASK_KEYS),
  });
}

export function useUpdateTarefaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tarefaId, payload }: { tarefaId: number; payload: TarefaPayload }) =>
      tarefasApi.update(tarefaId, payload),
    onSuccess: () => invalidate(queryClient, TASK_KEYS),
  });
}

export function useCompleteTarefaMutation() {
  const queryClient = useQueryClient();
  const uid = useSession.getState().usuario?.idUsuario ?? 0;
  return useMutation({
    mutationFn: (tarefaId: number) => tarefasApi.complete(tarefaId),
    onMutate: async (tarefaId) => {
      const key = qk.tarefas(uid);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<TarefaResponse[]>(key);
      queryClient.setQueryData<TarefaResponse[]>(key, (old) =>
        old?.map((task) => (task.idTarefa === tarefaId ? { ...task, concluida: true } : task)),
      );
      queryClient.setQueryData(qk.priorizadas(uid), (old: unknown) =>
        Array.isArray(old) ? old.filter((task: TarefaResponse) => task.idTarefa !== tarefaId) : old,
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(qk.tarefas(uid), context.previous);
    },
    onSettled: () => invalidate(queryClient, TASK_KEYS),
  });
}

export function useReopenTarefaMutation() {
  const queryClient = useQueryClient();
  const uid = useSession.getState().usuario?.idUsuario ?? 0;
  return useMutation({
    mutationFn: (tarefaId: number) => tarefasApi.reopen(tarefaId),
    onMutate: async (tarefaId) => {
      const key = qk.tarefas(uid);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<TarefaResponse[]>(key);
      queryClient.setQueryData<TarefaResponse[]>(key, (old) =>
        old?.map((task) => (task.idTarefa === tarefaId ? { ...task, concluida: false } : task)),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(qk.tarefas(uid), context.previous);
    },
    onSettled: () => invalidate(queryClient, TASK_KEYS),
  });
}

export function useDeleteTarefaMutation() {
  const queryClient = useQueryClient();
  const uid = useSession.getState().usuario?.idUsuario ?? 0;
  return useMutation({
    mutationFn: (tarefaId: number) => tarefasApi.remove(tarefaId),
    onMutate: async (tarefaId) => {
      const key = qk.tarefas(uid);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<TarefaResponse[]>(key);
      queryClient.setQueryData<TarefaResponse[]>(key, (old) =>
        old?.filter((task) => task.idTarefa !== tarefaId),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(qk.tarefas(uid), context.previous);
    },
    onSettled: () => invalidate(queryClient, TASK_KEYS),
  });
}

export function useCreateAgendaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AgendaPayload) => agendaApi.create(currentUserId(), payload),
    onSuccess: () => invalidate(queryClient, [['agenda'], ['relatorios']]),
  });
}

export function useUpdateAgendaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventoId, payload }: { eventoId: number; payload: AgendaPayload }) =>
      agendaApi.update(eventoId, payload),
    onSuccess: () => invalidate(queryClient, [['agenda'], ['relatorios']]),
  });
}

export function useDeleteAgendaMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventoId: number) => agendaApi.remove(eventoId),
    onSuccess: () => invalidate(queryClient, [['agenda'], ['relatorios']]),
  });
}

export function useRegisterStudyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: TempoEstudoPayload) => {
      const uid = currentUserId();
      const record = await tempoApi.create(uid, payload);
      const now = new Date();
      // Desempenho stores integer hours (backend DTO), so sub-30-minute
      // sessions cannot be represented there. Study time remains exact.
      const hours = Math.round(payload.minutos / 60);
      if (hours > 0) {
        try {
          await desempenhoApi.create({
            usuarioId: uid,
            materiaId: payload.materiaId,
            mes: now.getMonth() + 1,
            ano: now.getFullYear(),
            horasConcluidas: hours,
          });
        } catch {
          // Study time is the source of truth; performance sync is best effort.
        }
      }
      return record;
    },
    onSuccess: () => invalidate(queryClient, [['tempo'], ['desempenho'], ['relatorios']]),
  });
}

export function useSetWeeklyGoalMutation() {
  return useMutation({
    mutationFn: (horas: number) => metaApi.setWeekly(currentUserId(), horas),
    onSuccess: (_data, horas) => {
      usePreferences.getState().setWeeklyGoal(horas);
    },
  });
}

export function useSetSubjectGoalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      materiaId,
      mes,
      ano,
      horasMeta,
    }: {
      materiaId: number;
      mes: number;
      ano: number;
      horasMeta: number;
    }) => metaApi.setSubject(currentUserId(), { materiaId, mes, ano, horasMeta }),
    onSuccess: () => invalidate(queryClient, [['desempenho']]),
  });
}
