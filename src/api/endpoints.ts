import { apiRequest } from './client';
import type {
  AgendaEvent,
  AgendaPayload,
  Desempenho,
  DesempenhoPayload,
  LoginPayload,
  LoginResponse,
  MateriaPayload,
  MateriaResponse,
  MetaMateriaPayload,
  Notificacao,
  RegisterPayload,
  Relatorio,
  TarefaPayload,
  TarefaPriorizada,
  TarefaResponse,
  TempoEstudo,
  TempoEstudoPayload,
  TopicoResponse,
  UsuarioResponse,
} from './types';

export interface ProfilePayload {
  nome: string;
  instituicao: string;
  serie: string;
}

export interface EmailPayload {
  novoEmail: string;
  senhaAtual: string;
}

export interface PasswordPayload {
  senhaAtual: string;
  novaSenha: string;
  confirmarSenha: string;
}

export const authApi = {
  login: (payload: LoginPayload) =>
    apiRequest<LoginResponse>({ method: 'POST', url: '/auth/login', data: payload }),
  register: (payload: RegisterPayload) =>
    apiRequest<{ status: number; message: string }>({ method: 'POST', url: '/auth/register', data: payload }),
  validate: () => apiRequest<string>({ method: 'GET', url: '/auth/validate' }),
};

export const usuarioApi = {
  me: () => apiRequest<UsuarioResponse>({ method: 'GET', url: '/usuarios/me' }),
  perfil: (email: string) =>
    apiRequest<UsuarioResponse>({
      method: 'GET',
      url: '/usuarios/perfil',
      params: { email },
    }),
  updatePerfil: (email: string, payload: ProfilePayload) =>
    apiRequest<UsuarioResponse>({
      method: 'PUT',
      url: '/usuarios/perfil',
      params: { email },
      data: payload,
    }),
  changeEmail: (emailAtual: string, payload: EmailPayload) =>
    apiRequest<void>({
      method: 'POST',
      url: '/usuarios/email',
      params: { emailAtual },
      data: payload,
    }),
  changePassword: (usuarioId: number, payload: PasswordPayload) =>
    apiRequest<void>({
      method: 'POST',
      url: `/usuarios/${usuarioId}/senha`,
      data: payload,
    }),
};

export const materiasApi = {
  list: (usuarioId: number) =>
    apiRequest<MateriaResponse[]>({ method: 'GET', url: `/materias/usuario/${usuarioId}` }),
  active: (usuarioId: number) =>
    apiRequest<MateriaResponse[]>({ method: 'GET', url: `/materias/usuario/${usuarioId}/ativas` }),
  create: (usuarioId: number, payload: MateriaPayload) =>
    apiRequest<void>({ method: 'POST', url: `/materias/usuario/${usuarioId}`, data: payload }),
  update: (materiaId: number, usuarioId: number, payload: MateriaPayload) =>
    apiRequest<MateriaResponse>({
      method: 'PUT',
      url: `/materias/${materiaId}/usuario/${usuarioId}`,
      data: payload,
    }),
  remove: (materiaId: number) =>
    apiRequest<void>({ method: 'DELETE', url: `/materias/${materiaId}` }),
};

export const topicosApi = {
  list: (materiaId: number) =>
    apiRequest<TopicoResponse[]>({ method: 'GET', url: `/topicos/materia/${materiaId}` }),
  create: (materiaId: number, nome: string) =>
    apiRequest<void>({ method: 'POST', url: `/topicos/materia/${materiaId}`, data: { nome } }),
  update: (topicoId: number, materiaId: number, payload: { nome: string; concluido: boolean }) =>
    apiRequest<void>({
      method: 'PUT',
      url: `/topicos/${topicoId}/materia/${materiaId}`,
      data: payload,
    }),
  complete: (topicoId: number) =>
    apiRequest<void>({ method: 'POST', url: `/topicos/${topicoId}/concluir` }),
  remove: (topicoId: number) =>
    apiRequest<void>({ method: 'DELETE', url: `/topicos/${topicoId}` }),
};

export const tarefasApi = {
  prioritized: (usuarioId: number) =>
    apiRequest<TarefaPriorizada[]>({ method: 'GET', url: `/tarefas/priorizadas/${usuarioId}` }),
  list: (usuarioId: number) =>
    apiRequest<TarefaResponse[]>({ method: 'GET', url: `/tarefas/usuario/${usuarioId}` }),
  byMateria: (materiaId: number) =>
    apiRequest<TarefaResponse[]>({ method: 'GET', url: `/tarefas/materia/${materiaId}` }),
  create: (usuarioId: number, materiaId: number, payload: TarefaPayload) =>
    apiRequest<void>({
      method: 'POST',
      url: `/tarefas/${usuarioId}/materia/${materiaId}`,
      data: payload,
    }),
  update: (tarefaId: number, payload: TarefaPayload) =>
    apiRequest<void>({ method: 'PUT', url: `/tarefas/${tarefaId}`, data: payload }),
  complete: (tarefaId: number) =>
    apiRequest<void>({ method: 'POST', url: `/tarefas/${tarefaId}/concluir` }),
  reopen: (tarefaId: number) =>
    apiRequest<void>({ method: 'POST', url: `/tarefas/${tarefaId}/reabrir` }),
  remove: (tarefaId: number) =>
    apiRequest<void>({ method: 'DELETE', url: `/tarefas/${tarefaId}` }),
};

export const agendaApi = {
  list: (usuarioId: number) =>
    apiRequest<AgendaEvent[]>({ method: 'GET', url: `/agenda/usuario/${usuarioId}` }),
  create: (usuarioId: number, payload: AgendaPayload) =>
    apiRequest<AgendaEvent>({ method: 'POST', url: `/agenda/${usuarioId}`, data: payload }),
  update: (eventoId: number, payload: AgendaPayload) =>
    apiRequest<AgendaEvent>({ method: 'PUT', url: `/agenda/${eventoId}`, data: payload }),
  remove: (eventoId: number) =>
    apiRequest<void>({ method: 'DELETE', url: `/agenda/${eventoId}` }),
};

export const tempoApi = {
  list: (usuarioId: number) =>
    apiRequest<TempoEstudo[]>({ method: 'GET', url: `/tempos-estudo/usuario/${usuarioId}` }),
  byMateria: (materiaId: number) =>
    apiRequest<TempoEstudo[]>({ method: 'GET', url: `/tempos-estudo/materia/${materiaId}` }),
  create: (usuarioId: number, payload: TempoEstudoPayload) =>
    apiRequest<TempoEstudo>({ method: 'POST', url: `/tempos-estudo/${usuarioId}`, data: payload }),
};

export const desempenhoApi = {
  list: (usuarioId: number, mes: number, ano: number) =>
    apiRequest<Desempenho[]>({
      method: 'GET',
      url: `/desempenho/usuario/${usuarioId}/periodo/${mes}/${ano}`,
    }),
  byMateria: (usuarioId: number, materiaId: number, mes: number, ano: number) =>
    apiRequest<Desempenho>({
      method: 'GET',
      url: `/desempenho/usuario/${usuarioId}/materia/${materiaId}/periodo/${mes}/${ano}`,
    }),
  create: (payload: DesempenhoPayload) =>
    apiRequest<Desempenho>({ method: 'POST', url: '/desempenho', data: payload }),
};

export const progressoApi = {
  user: (usuarioId: number) =>
    apiRequest<number>({ method: 'GET', url: `/progresso/usuario/${usuarioId}` }),
  bySubject: (usuarioId: number) =>
    apiRequest<Record<string, number>>({
      method: 'GET',
      url: `/progresso/usuario/${usuarioId}/materias`,
    }),
  subject: (materiaId: number) =>
    apiRequest<number>({ method: 'GET', url: `/progresso/materia/${materiaId}` }),
};

export const metaApi = {
  setWeekly: (usuarioId: number, horas: number) =>
    apiRequest<void>({
      method: 'PUT',
      url: `/meta/semana/${usuarioId}`,
      params: { horas },
    }),
  setSubject: (usuarioId: number, payload: MetaMateriaPayload) =>
    apiRequest<void>({ method: 'PUT', url: `/meta/materia/${usuarioId}`, data: payload }),
};

export const notificacoesApi = {
  day: (usuarioId: number) =>
    apiRequest<Notificacao>({ method: 'GET', url: `/notificacoes/dia/${usuarioId}` }),
  upcoming: (usuarioId: number) =>
    apiRequest<TarefaResponse[]>({
      method: 'GET',
      url: `/notificacoes/tarefas-proximas/${usuarioId}`,
    }),
  desempenho: (usuarioId: number) =>
    apiRequest<number>({ method: 'GET', url: `/notificacoes/desempenho/${usuarioId}` }),
};

export const relatoriosApi = {
  periodo: (usuarioId: number, dataInicio: string, dataFim: string) =>
    apiRequest<Relatorio>({
      method: 'POST',
      url: `/relatorios/periodo/${usuarioId}`,
      params: { dataInicio, dataFim },
    }),
  materia: (materiaId: number, mesInicio: string, mesFim: string) =>
    apiRequest<Relatorio>({
      method: 'POST',
      url: `/relatorios/materia/${materiaId}`,
      params: { mesInicio, mesFim },
    }),
  tempo: (usuarioId: number, mes: number, ano: number) =>
    apiRequest<Relatorio>({
      method: 'GET',
      url: `/relatorios/usuario/${usuarioId}/tempo/${mes}/${ano}`,
    }),
};
