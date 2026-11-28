export type UsuarioRole = 'ADMIN' | 'USER';

export interface UsuarioResponse {
  idUsuario: number;
  nome: string;
  email: string;
  serie: string;
  instituicao: string;
  criadoEm: string;
  role: UsuarioRole;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  usuario: UsuarioResponse;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  confirmPassword: string;
  nome: string;
  instituicao: string;
  serie: string;
}

export interface MateriaResponse {
  idMateria: number;
  nome: string;
  ativa: boolean;
  dificuldade: number;
}

export interface MateriaPayload {
  nome: string;
  ativa?: boolean;
  dificuldade: number;
}

export interface TopicoResponse {
  idTopico: number;
  nome: string;
  concluido: boolean;
}

export interface TarefaResponse {
  idTarefa: number;
  titulo: string;
  descricao: string;
  dataVencimento: string;
  cor: string;
  concluida: boolean;
  materiaId: number | null;
}

export interface TarefaPriorizada extends TarefaResponse {
  prioridadeCalculada: number;
  nomeMateria: string | null;
  usuarioId: number;
}

export interface TarefaPayload {
  titulo: string;
  descricao: string;
  dataVencimento: string;
  cor: string;
  materiaId?: number;
}

export interface AgendaEvent {
  id: number;
  usuarioId: number;
  data: string;
  titulo: string;
  tipo: string;
}

export interface AgendaPayload {
  data: string;
  titulo: string;
  tipo: string;
}

export type StudyType = 'EXERCICIO' | 'VIDEO' | 'APOSTILA';

export interface TempoEstudo {
  id: number;
  usuarioId: number;
  materiaId: number;
  mes: number;
  ano: number;
  minutosAtividade: number;
  minutosVideo: number;
  minutosApostila: number;
}

export interface TempoEstudoPayload {
  tipo: StudyType;
  minutos: number;
  materiaId: number;
}

export interface Desempenho {
  id: number | null;
  usuarioId: number;
  materiaId: number;
  mes: number;
  ano: number;
  horasConcluidas: number;
  horasMeta: number;
}

export interface DesempenhoPayload {
  usuarioId: number;
  materiaId: number;
  mes: number;
  ano: number;
  horasConcluidas: number;
}

export interface MetaMateriaPayload {
  materiaId: number;
  mes: number;
  ano: number;
  horasMeta: number;
}

export interface Notificacao {
  mensagem: string;
  desempenho: number;
  tarefasProximas: string[];
}

export interface Relatorio {
  periodo: string;
  desempenho: Desempenho[];
  tempoEstudo: TempoEstudo[];
  eventos: AgendaEvent[];
}

export interface DistribuicaoMateria {
  materiaId: number;
  nomeMateria: string;
  dificuldade: number;
  horasSugeridas: number;
}

export interface ApiErrorBody {
  status: number;
  message: string;
  timestamp?: string;
  errors?: string[];
}

export type ProgressoMap = Record<string, number>;

export const STUDY_TYPES: { value: StudyType; label: string }[] = [
  { value: 'EXERCICIO', label: 'Exercícios' },
  { value: 'VIDEO', label: 'Vídeos' },
  { value: 'APOSTILA', label: 'Apostilas' },
];

export const AGENDA_TYPES = ['Prova', 'Atividade', 'Apresentação', 'Trabalho'] as const;
export type AgendaType = (typeof AGENDA_TYPES)[number];

export const TASK_COLORS = [
  '#95C5EB',
  '#F2B8B5',
  '#C8E6C9',
  '#FFE082',
  '#D1C4E9',
  '#FFCCBC',
] as const;
