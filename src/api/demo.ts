import type { AxiosRequestConfig } from 'axios';
import { addDays, addMonths } from 'date-fns';
import { computePriorityScore } from '../lib/priority';
import { toApiDate } from '../lib/dates';
import { ApiRequestError } from './errors';
import type {
  AgendaEvent,
  Desempenho,
  LoginResponse,
  MateriaResponse,
  Notificacao,
  Relatorio,
  TarefaPriorizada,
  TarefaResponse,
  TempoEstudo,
  TopicoResponse,
  UsuarioResponse,
} from './types';

/**
 * In-memory fixtures used only when EXPO_PUBLIC_DEMO=1.
 * Every mutation is reflected so the whole app is explorable offline.
 */

const now = new Date();
const iso = (offset: number) => toApiDate(addDays(now, offset));
const currentMonth = now.getMonth() + 1;
const currentYear = now.getFullYear();
const previous = addMonths(now, -1);
const previousMonth = previous.getMonth() + 1;
const previousYear = previous.getFullYear();

let nextMateriaId = 100;
let nextTopicoId = 500;
let nextTarefaId = 900;
let nextAgendaId = 700;
let nextTempoId = 300;
let weeklyGoalHours: number | null = null;

const demoUser: UsuarioResponse = {
  idUsuario: 1,
  nome: 'Gustavo Salgado de Almeida',
  email: 'demo@eranitor.app',
  serie: 'Terceiro EM',
  instituicao: 'ETEC Prof. Horacio Augusto da Silveira',
  criadoEm: `${currentYear}-02-14T09:12:00`,
  role: 'USER',
};

const users: { usuario: UsuarioResponse; password: string }[] = [
  { usuario: demoUser, password: 'demo1234' },
];

let currentUser = demoUser;

let materias: MateriaResponse[] = [
  { idMateria: 1, nome: 'História', ativa: true, dificuldade: 5 },
  { idMateria: 2, nome: 'Geografia', ativa: true, dificuldade: 4 },
  { idMateria: 3, nome: 'Biologia', ativa: true, dificuldade: 3 },
  { idMateria: 4, nome: 'Matemática', ativa: true, dificuldade: 5 },
  { idMateria: 5, nome: 'Português', ativa: true, dificuldade: 2 },
  { idMateria: 6, nome: 'Física', ativa: true, dificuldade: 4 },
];

let topicos: Record<number, TopicoResponse[]> = {
  1: [
    { idTopico: 1, nome: 'Revolução Industrial', concluido: true },
    { idTopico: 2, nome: 'Brasil República', concluido: false },
    { idTopico: 3, nome: 'Guerra Fria', concluido: false },
  ],
  2: [
    { idTopico: 4, nome: 'Cartografia', concluido: true },
    { idTopico: 5, nome: 'Urbanização', concluido: false },
  ],
  3: [
    { idTopico: 6, nome: 'Ecologia', concluido: false },
    { idTopico: 7, nome: 'Genética', concluido: false },
    { idTopico: 8, nome: 'Citologia', concluido: true },
  ],
  4: [
    { idTopico: 9, nome: 'Funções', concluido: false },
    { idTopico: 10, nome: 'Trigonometria', concluido: false },
  ],
  5: [{ idTopico: 11, nome: 'Análise literária', concluido: false }],
  6: [{ idTopico: 12, nome: 'Cinemática', concluido: false }],
};

const taskSeed: Omit<TarefaResponse, 'idTarefa'>[] = [
  {
    titulo: 'Revisar Revolução Industrial',
    descricao: 'Ler o capítulo 6 e montar um resumo com as principais fases.',
    dataVencimento: iso(-3),
    cor: '#95C5EB',
    concluida: false,
    materiaId: 1,
  },
  {
    titulo: 'Resumo do capítulo 4',
    descricao: 'Focar na transição do feudalismo para o capitalismo.',
    dataVencimento: iso(5),
    cor: '#D1C4E9',
    concluida: false,
    materiaId: 1,
  },
  {
    titulo: 'Exercícios de cartografia',
    descricao: 'Lista 3, questões 1 a 12.',
    dataVencimento: iso(0),
    cor: '#C8E6C9',
    concluida: false,
    materiaId: 2,
  },
  {
    titulo: 'Ler capítulo de ecologia',
    descricao: 'Cadeias alimentares e fluxo de energia.',
    dataVencimento: iso(2),
    cor: '#FFE082',
    concluida: false,
    materiaId: 3,
  },
  {
    titulo: 'Lista de funções',
    descricao: 'Exercícios 8 a 20 do livro.',
    dataVencimento: iso(-1),
    cor: '#F2B8B5',
    concluida: false,
    materiaId: 4,
  },
  {
    titulo: 'Redação dissertativa',
    descricao: 'Tema: mobilidade urbana nas grandes cidades.',
    dataVencimento: iso(4),
    cor: '#FFCCBC',
    concluida: false,
    materiaId: 5,
  },
  {
    titulo: 'Relatório de laboratório',
    descricao: 'Observação de células vegetais.',
    dataVencimento: iso(9),
    cor: '#C8E6C9',
    concluida: false,
    materiaId: 3,
  },
  {
    titulo: 'Prova simulada de física',
    descricao: 'Simulado com 20 questões de cinemática.',
    dataVencimento: iso(6),
    cor: '#95C5EB',
    concluida: false,
    materiaId: 6,
  },
  {
    titulo: 'Mapa mental de urbanização',
    descricao: 'Relacionar êxodo rural, metropolização e periferização.',
    dataVencimento: iso(12),
    cor: '#D1C4E9',
    concluida: false,
    materiaId: 2,
  },
  {
    titulo: 'Revisar trigonometria',
    descricao: 'Seno, cosseno e tangente no ciclo trigonométrico.',
    dataVencimento: iso(1),
    cor: '#FFE082',
    concluida: false,
    materiaId: 4,
  },
  {
    titulo: 'Análise de poema',
    descricao: 'Poema de Drummond — figuras de linguagem.',
    dataVencimento: iso(15),
    cor: '#FFCCBC',
    concluida: false,
    materiaId: 5,
  },
  {
    titulo: 'Fichamento de história',
    descricao: 'Guerra Fria: principais acontecimentos.',
    dataVencimento: iso(-8),
    cor: '#95C5EB',
    concluida: true,
    materiaId: 1,
  },
  {
    titulo: 'Quiz de biologia',
    descricao: 'Revisão de citologia.',
    dataVencimento: iso(-2),
    cor: '#C8E6C9',
    concluida: true,
    materiaId: 3,
  },
  {
    titulo: 'Exercícios de geografia',
    descricao: 'Questões sobre clima e vegetação.',
    dataVencimento: iso(3),
    cor: '#F2B8B5',
    concluida: true,
    materiaId: 2,
  },
];

let tarefas: TarefaResponse[] = taskSeed.map((task) => ({
  idTarefa: nextTarefaId++,
  ...task,
}));

let agenda: AgendaEvent[] = [
  { id: nextAgendaId++, usuarioId: 1, data: iso(3), titulo: 'Prova de História', tipo: 'Prova' },
  { id: nextAgendaId++, usuarioId: 1, data: iso(7), titulo: 'Trabalho de Geografia', tipo: 'Trabalho' },
  { id: nextAgendaId++, usuarioId: 1, data: iso(10), titulo: 'Apresentação de Biologia', tipo: 'Apresentação' },
  { id: nextAgendaId++, usuarioId: 1, data: iso(14), titulo: 'Simulado de Matemática', tipo: 'Prova' },
  { id: nextAgendaId++, usuarioId: 1, data: iso(-2), titulo: 'Entrega da redação', tipo: 'Atividade' },
  { id: nextAgendaId++, usuarioId: 1, data: iso(21), titulo: 'Feira de ciências', tipo: 'Apresentação' },
  { id: nextAgendaId++, usuarioId: 1, data: iso(28), titulo: 'Prova de Física', tipo: 'Prova' },
];

function buildTempo(materiaId: number, mes: number, ano: number, activity: number, video: number, apostila: number): TempoEstudo {
  return {
    id: nextTempoId++,
    usuarioId: 1,
    materiaId,
    mes,
    ano,
    minutosAtividade: activity,
    minutosVideo: video,
    minutosApostila: apostila,
  };
}

let tempo: TempoEstudo[] = [
  buildTempo(1, currentMonth, currentYear, 600, 360, 120),
  buildTempo(2, currentMonth, currentYear, 420, 180, 60),
  buildTempo(3, currentMonth, currentYear, 180, 40, 20),
  buildTempo(4, currentMonth, currentYear, 300, 80, 40),
  buildTempo(5, currentMonth, currentYear, 120, 40, 20),
  buildTempo(6, currentMonth, currentYear, 240, 40, 20),
  buildTempo(1, previousMonth, previousYear, 300, 180, 60),
  buildTempo(2, previousMonth, previousYear, 240, 120, 40),
  buildTempo(3, previousMonth, previousYear, 120, 40, 20),
  buildTempo(4, previousMonth, previousYear, 180, 60, 20),
];

const metas: Record<number, number> = { 1: 13, 2: 13, 3: 13, 4: 13, 5: 10, 6: 8 };

function concludedHours(materiaId: number, mes: number, ano: number): number {
  const total = tempo
    .filter((row) => row.materiaId === materiaId && row.mes === mes && row.ano === ano)
    .reduce((acc, row) => acc + row.minutosAtividade + row.minutosVideo + row.minutosApostila, 0);
  return Math.round((total / 60) * 10) / 10;
}

let desempenho: Desempenho[] = materias.map((materia) => ({
  id: 1,
  usuarioId: 1,
  materiaId: materia.idMateria,
  mes: currentMonth,
  ano: currentYear,
  horasConcluidas: concludedHours(materia.idMateria, currentMonth, currentYear),
  horasMeta: metas[materia.idMateria] ?? 10,
}));

desempenho = desempenho.concat(
  materias.map((materia) => ({
    id: 2,
    usuarioId: 1,
    materiaId: materia.idMateria,
    mes: previousMonth,
    ano: previousYear,
    horasConcluidas: concludedHours(materia.idMateria, previousMonth, previousYear),
    horasMeta: metas[materia.idMateria] ?? 10,
  })),
);

function progressBySubject(): Record<string, number> {
  const result: Record<string, number> = {};
  for (const materia of materias) {
    const rows = tarefas.filter((task) => task.materiaId === materia.idMateria);
    const done = rows.filter((task) => task.concluida).length;
    result[String(materia.idMateria)] = rows.length === 0 ? 0 : Math.round((done / rows.length) * 1000) / 10;
  }
  return result;
}

function overallProgress(): number {
  if (tarefas.length === 0) return 0;
  const done = tarefas.filter((task) => task.concluida).length;
  return Math.round((done / tarefas.length) * 1000) / 10;
}

function prioritized(): TarefaPriorizada[] {
  const map = progressBySubject();
  return tarefas
    .filter((task) => !task.concluida && task.materiaId != null)
    .map((task) => {
      const materia = materias.find((row) => row.idMateria === task.materiaId);
      const progress = map[String(task.materiaId)] ?? 0;
      return {
        ...task,
        usuarioId: 1,
        nomeMateria: materia?.nome ?? null,
        prioridadeCalculada: computePriorityScore(task, materia?.dificuldade ?? 1, progress),
      };
    })
    .sort((a, b) => b.prioridadeCalculada - a.prioridadeCalculada);
}

function upcoming(days = 3): TarefaResponse[] {
  const limit = iso(days);
  return tarefas
    .filter((task) => !task.concluida && task.dataVencimento >= iso(0) && task.dataVencimento <= limit)
    .sort((a, b) => a.dataVencimento.localeCompare(b.dataVencimento));
}

function dailyNotification(): Notificacao {
  const next = upcoming(3);
  const titles = next.map((task) => task.titulo);
  return {
    mensagem: `Você completou ${Math.round(overallProgress())}% esta semana! Próximas: ${
      titles.length ? titles.join(', ') : 'sem tarefas próximas'
    }`,
    desempenho: overallProgress(),
    tarefasProximas: titles,
  };
}

function buildReport(inicio: string, fim: string, materiaId?: number): Relatorio {
  const [y, m] = inicio.split('-').map(Number);
  const perf = desempenho.filter(
    (row) => row.mes === m && row.ano === y && (materiaId == null || row.materiaId === materiaId),
  );
  const study = tempo.filter(
    (row) => row.mes === m && row.ano === y && (materiaId == null || row.materiaId === materiaId),
  );
  const events = materiaId == null ? agenda.filter((event) => event.data >= inicio && event.data <= fim) : [];
  return {
    periodo: `${inicio} a ${fim}`,
    desempenho: clone(perf),
    tempoEstudo: clone(study),
    eventos: clone(events),
  };
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function num(value: string | null | undefined, fallback = 0): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function issue(usuario: UsuarioResponse): LoginResponse {
  const stamp = Date.now();
  return {
    token: `demo-access-${usuario.idUsuario}-${stamp}`,
    refreshToken: `demo-refresh-${usuario.idUsuario}-${stamp}`,
    usuario: clone(usuario),
  };
}

function bodyOf<T>(config: AxiosRequestConfig): T {
  if (typeof config.data === 'string') return JSON.parse(config.data) as T;
  return (config.data ?? {}) as T;
}

export async function demoRequest<T>(config: AxiosRequestConfig): Promise<T> {
  await sleep(120 + Math.random() * 180);

  const method = (config.method ?? 'get').toUpperCase();
  const [rawPath, rawQuery] = (config.url ?? '').split('?');
  const path = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const query = new URLSearchParams(rawQuery ?? '');
  for (const [key, value] of Object.entries(config.params ?? {})) {
    if (value !== undefined && value !== null) query.set(key, String(value));
  }
  const body = bodyOf<Record<string, unknown>>(config);
  const q = (key: string) => query.get(key);

  // ---- Auth -------------------------------------------------------------
  if (method === 'POST' && path === '/auth/login') {
    const email = String(body.email ?? '').trim().toLowerCase();
    const password = String(body.password ?? '');
    const found = users.find((row) => row.usuario.email.toLowerCase() === email);
    if (!found || found.password !== password) {
      throw new ApiRequestError(401, 'E-mail ou senha inválidos.');
    }
    currentUser = found.usuario;
    return issue(found.usuario) as T;
  }

  if (method === 'POST' && path === '/auth/register') {
    const email = String(body.email ?? '').trim().toLowerCase();
    if (users.some((row) => row.usuario.email.toLowerCase() === email)) {
      throw new ApiRequestError(409, 'E-mail já cadastrado.');
    }
    const usuario: UsuarioResponse = {
      idUsuario: users.length + 1,
      nome: String(body.nome ?? 'Estudante'),
      email,
      serie: String(body.serie ?? ''),
      instituicao: String(body.instituicao ?? ''),
      criadoEm: new Date().toISOString().slice(0, 19),
      role: 'USER',
    };
    users.push({ usuario, password: String(body.password ?? '') });
    return { status: 201, message: 'Usuário criado com sucesso.' } as T;
  }

  if (method === 'GET' && path === '/auth/validate') {
    return 'Token válido' as T;
  }

  if (method === 'POST' && path === '/auth/refresh') {
    return issue(currentUser) as T;
  }

  // ---- Usuários ---------------------------------------------------------
  if (method === 'GET' && (path === '/usuarios/me' || path === '/usuarios/perfil')) {
    return clone(currentUser) as T;
  }

  if (method === 'PUT' && path === '/usuarios/perfil') {
    currentUser = {
      ...currentUser,
      nome: String(body.nome ?? currentUser.nome),
      instituicao: String(body.instituicao ?? currentUser.instituicao),
      serie: String(body.serie ?? currentUser.serie),
    };
    const index = users.findIndex((row) => row.usuario.idUsuario === currentUser.idUsuario);
    if (index >= 0) users[index].usuario = currentUser;
    return clone(currentUser) as T;
  }

  if (method === 'POST' && path === '/usuarios/email') {
    const email = String(body.novoEmail ?? '').trim().toLowerCase();
    if (!email.includes('@')) throw new ApiRequestError(400, 'Informe um e-mail válido.');
    currentUser = { ...currentUser, email };
    return undefined as T;
  }

  if (method === 'POST' && /^\/usuarios\/\d+\/senha$/.test(path)) {
    const found = users.find((row) => row.usuario.idUsuario === currentUser.idUsuario);
    if (found && String(body.senhaAtual ?? '') !== found.password) {
      throw new ApiRequestError(500, 'Não foi possível alterar a senha. Verifique a senha atual.');
    }
    if (found) found.password = String(body.novaSenha ?? found.password);
    return undefined as T;
  }

  if (method === 'GET' && path.startsWith('/usuarios/login/')) {
    return clone(currentUser) as T;
  }

  // ---- Matérias ---------------------------------------------------------
  if (method === 'GET' && /^\/materias\/usuario\/\d+(\/ativas)?$/.test(path)) {
    const onlyActive = path.endsWith('/ativas');
    return clone(materias.filter((row) => (onlyActive ? row.ativa : true))) as T;
  }

  if (method === 'POST' && /^\/materias\/usuario\/\d+$/.test(path)) {
    const nome = String(body.nome ?? '').trim();
    if (!nome) throw new ApiRequestError(400, 'Informe o nome da matéria.');
    if (materias.some((row) => row.nome.toLowerCase() === nome.toLowerCase())) {
      throw new ApiRequestError(500, 'Não foi possível cadastrar a matéria.');
    }
    materias.push({
      idMateria: nextMateriaId++,
      nome,
      ativa: body.ativa !== false,
      dificuldade: Math.min(5, Math.max(1, num(String(body.dificuldade ?? 3), 3))),
    });
    return undefined as T;
  }

  if (method === 'PUT' && /^\/materias\/\d+\/usuario\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    const index = materias.findIndex((row) => row.idMateria === id);
    if (index < 0) throw new ApiRequestError(404, 'Matéria não encontrada.');
    materias[index] = {
      ...materias[index],
      nome: String(body.nome ?? materias[index].nome),
      ativa: body.ativa !== false,
      dificuldade: Math.min(5, Math.max(1, num(String(body.dificuldade ?? materias[index].dificuldade), 3))),
    };
    return clone(materias[index]) as T;
  }

  if (method === 'DELETE' && /^\/materias\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    materias = materias.filter((row) => row.idMateria !== id);
    tarefas = tarefas.map((task) => (task.materiaId === id ? { ...task, materiaId: null } : task));
    return undefined as T;
  }

  // ---- Tópicos ----------------------------------------------------------
  if (method === 'GET' && /^\/topicos\/materia\/\d+$/.test(path)) {
    const materiaId = Number(path.split('/')[3]);
    return clone(topicos[materiaId] ?? []) as T;
  }

  if (method === 'POST' && /^\/topicos\/materia\/\d+$/.test(path)) {
    const materiaId = Number(path.split('/')[3]);
    topicos[materiaId] = topicos[materiaId] ?? [];
    topicos[materiaId].push({
      idTopico: nextTopicoId++,
      nome: String(body.nome ?? 'Novo tópico'),
      concluido: false,
    });
    return undefined as T;
  }

  if (method === 'PUT' && /^\/topicos\/\d+\/materia\/\d+$/.test(path)) {
    const parts = path.split('/');
    const topicoId = Number(parts[2]);
    const materiaId = Number(parts[4]);
    const list = topicos[materiaId] ?? [];
    const index = list.findIndex((row) => row.idTopico === topicoId);
    if (index >= 0) {
      list[index] = {
        ...list[index],
        nome: String(body.nome ?? list[index].nome),
        concluido: Boolean(body.concluido),
      };
    }
    return undefined as T;
  }

  if (method === 'POST' && /^\/topicos\/\d+\/concluir$/.test(path)) {
    const topicoId = Number(path.split('/')[2]);
    for (const list of Object.values(topicos)) {
      const row = list.find((item) => item.idTopico === topicoId);
      if (row) row.concluido = true;
    }
    return undefined as T;
  }

  if (method === 'DELETE' && /^\/topicos\/\d+$/.test(path)) {
    const topicoId = Number(path.split('/')[2]);
    for (const key of Object.keys(topicos)) {
      topicos[Number(key)] = topicos[Number(key)].filter((row) => row.idTopico !== topicoId);
    }
    return undefined as T;
  }

  // ---- Tarefas ----------------------------------------------------------
  if (method === 'GET' && /^\/tarefas\/priorizadas\/\d+$/.test(path)) {
    return clone(prioritized()) as T;
  }

  if (method === 'GET' && /^\/tarefas\/usuario\/\d+$/.test(path)) {
    return clone(tarefas) as T;
  }

  if (method === 'GET' && /^\/tarefas\/materia\/\d+$/.test(path)) {
    const materiaId = Number(path.split('/')[3]);
    return clone(tarefas.filter((task) => task.materiaId === materiaId)) as T;
  }

  if (method === 'GET' && /^\/tarefas\/topico\/\d+$/.test(path)) {
    return [] as T;
  }

  if (method === 'POST' && /^\/tarefas\/\d+\/materia\/\d+$/.test(path)) {
    const parts = path.split('/');
    const materiaId = Number(parts[4]);
    if (!materias.some((row) => row.idMateria === materiaId)) {
      throw new ApiRequestError(409, 'Matéria não encontrada.');
    }
    tarefas.push({
      idTarefa: nextTarefaId++,
      titulo: String(body.titulo ?? 'Nova tarefa'),
      descricao: String(body.descricao ?? ''),
      dataVencimento: String(body.dataVencimento ?? iso(0)),
      cor: String(body.cor ?? '#95C5EB'),
      concluida: false,
      materiaId,
    });
    return undefined as T;
  }

  if (method === 'PUT' && /^\/tarefas\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    const index = tarefas.findIndex((row) => row.idTarefa === id);
    if (index < 0) throw new ApiRequestError(404, 'Tarefa não encontrada.');
    tarefas[index] = {
      ...tarefas[index],
      titulo: String(body.titulo ?? tarefas[index].titulo),
      descricao: String(body.descricao ?? tarefas[index].descricao),
      dataVencimento: String(body.dataVencimento ?? tarefas[index].dataVencimento),
      cor: String(body.cor ?? tarefas[index].cor),
      materiaId: body.materiaId == null ? null : Number(body.materiaId),
    };
    return undefined as T;
  }

  if (method === 'POST' && /^\/tarefas\/\d+\/concluir$/.test(path)) {
    const id = Number(path.split('/')[2]);
    const task = tarefas.find((row) => row.idTarefa === id);
    if (task) task.concluida = true;
    return undefined as T;
  }

  if (method === 'POST' && /^\/tarefas\/\d+\/reabrir$/.test(path)) {
    const id = Number(path.split('/')[2]);
    const task = tarefas.find((row) => row.idTarefa === id);
    if (task) task.concluida = false;
    return undefined as T;
  }

  if (method === 'DELETE' && /^\/tarefas\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    tarefas = tarefas.filter((row) => row.idTarefa !== id);
    return undefined as T;
  }

  // ---- Agenda -----------------------------------------------------------
  if (method === 'GET' && /^\/agenda\/usuario\/\d+$/.test(path)) {
    return clone(agenda) as T;
  }

  if (method === 'POST' && /^\/agenda\/\d+$/.test(path)) {
    const event: AgendaEvent = {
      id: nextAgendaId++,
      usuarioId: currentUser.idUsuario,
      data: String(body.data ?? iso(0)),
      titulo: String(body.titulo ?? 'Novo evento'),
      tipo: String(body.tipo ?? 'Atividade'),
    };
    agenda.push(event);
    return clone(event) as T;
  }

  if (method === 'PUT' && /^\/agenda\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    const index = agenda.findIndex((row) => row.id === id);
    if (index < 0) throw new ApiRequestError(500, 'Não foi possível atualizar o evento.');
    agenda[index] = {
      ...agenda[index],
      data: String(body.data ?? agenda[index].data),
      titulo: String(body.titulo ?? agenda[index].titulo),
      tipo: String(body.tipo ?? agenda[index].tipo),
    };
    return clone(agenda[index]) as T;
  }

  if (method === 'DELETE' && /^\/agenda\/\d+$/.test(path)) {
    const id = Number(path.split('/')[2]);
    agenda = agenda.filter((row) => row.id !== id);
    return undefined as T;
  }

  // ---- Tempo de estudo --------------------------------------------------
  if (method === 'GET' && /^\/tempos-estudo\/usuario\/\d+$/.test(path)) {
    return clone(tempo) as T;
  }

  if (method === 'GET' && /^\/tempos-estudo\/materia\/\d+$/.test(path)) {
    const materiaId = Number(path.split('/')[3]);
    return clone(tempo.filter((row) => row.materiaId === materiaId)) as T;
  }

  if (method === 'POST' && /^\/tempos-estudo\/\d+$/.test(path)) {
    const tipo = String(body.tipo ?? 'EXERCICIO');
    const minutos = Math.max(1, num(String(body.minutos ?? 0)));
    const materiaId = num(String(body.materiaId ?? 0));
    const record: TempoEstudo = {
      id: nextTempoId++,
      usuarioId: currentUser.idUsuario,
      materiaId,
      mes: currentMonth,
      ano: currentYear,
      minutosAtividade: tipo === 'EXERCICIO' ? minutos : 0,
      minutosVideo: tipo === 'VIDEO' ? minutos : 0,
      minutosApostila: tipo === 'APOSTILA' ? minutos : 0,
    };
    tempo.push(record);
    return clone(record) as T;
  }

  // ---- Desempenho -------------------------------------------------------
  if (method === 'POST' && path === '/desempenho') {
    const materiaId = num(String(body.materiaId ?? 0));
    const mes = num(String(body.mes ?? currentMonth), currentMonth);
    const ano = num(String(body.ano ?? currentYear), currentYear);
    const horas = num(String(body.horasConcluidas ?? 0));
    const index = desempenho.findIndex(
      (row) => row.materiaId === materiaId && row.mes === mes && row.ano === ano,
    );
    if (index >= 0) {
      desempenho[index] = {
        ...desempenho[index],
        horasConcluidas: Math.round((desempenho[index].horasConcluidas + horas) * 10) / 10,
      };
    } else {
      desempenho.push({
        id: desempenho.length + 1,
        usuarioId: currentUser.idUsuario,
        materiaId,
        mes,
        ano,
        horasConcluidas: horas,
        horasMeta: metas[materiaId] ?? 0,
      });
    }
    return clone(desempenho.find((row) => row.materiaId === materiaId && row.mes === mes && row.ano === ano)) as T;
  }

  if (method === 'GET' && /^\/desempenho\/usuario\/\d+\/periodo\/\d+\/\d+$/.test(path)) {
    const parts = path.split('/');
    const mes = Number(parts[5]);
    const ano = Number(parts[6]);
    return clone(desempenho.filter((row) => row.mes === mes && row.ano === ano)) as T;
  }

  if (method === 'GET' && /^\/desempenho\/usuario\/\d+\/materia\/\d+\/periodo\/\d+\/\d+$/.test(path)) {
    const parts = path.split('/');
    const materiaId = Number(parts[5]);
    const mes = Number(parts[7]);
    const ano = Number(parts[8]);
    const rows = desempenho.filter(
      (row) => row.materiaId === materiaId && row.mes === mes && row.ano === ano,
    );
    const horas = rows.reduce((acc, row) => acc + row.horasConcluidas, 0);
    const meta = rows.reduce((acc, row) => acc + row.horasMeta, 0);
    return {
      id: null,
      usuarioId: currentUser.idUsuario,
      materiaId,
      mes,
      ano,
      horasConcluidas: Math.round(horas * 10) / 10,
      horasMeta: meta,
    } as T;
  }

  // ---- Progresso --------------------------------------------------------
  if (method === 'GET' && /^\/progresso\/usuario\/\d+\/materias$/.test(path)) {
    return progressBySubject() as T;
  }

  if (method === 'GET' && /^\/progresso\/usuario\/\d+$/.test(path)) {
    return overallProgress() as T;
  }

  if (method === 'GET' && /^\/progresso\/materia\/\d+$/.test(path)) {
    const materiaId = Number(path.split('/')[3]);
    const rows = tarefas.filter((task) => task.materiaId === materiaId);
    const done = rows.filter((task) => task.concluida).length;
    return (rows.length === 0 ? 0 : Math.round((done / rows.length) * 1000) / 10) as T;
  }

  // ---- Metas ------------------------------------------------------------
  if (method === 'PUT' && /^\/meta\/semana\/\d+$/.test(path)) {
    const horas = num(q('horas'));
    if (horas <= 1 || horas > 168) throw new ApiRequestError(400, 'Informe entre 2 e 168 horas.');
    weeklyGoalHours = horas;
    return undefined as T;
  }

  if (method === 'PUT' && /^\/meta\/materia\/\d+$/.test(path)) {
    const materiaId = num(String(body.materiaId ?? 0));
    const mes = num(String(body.mes ?? currentMonth), currentMonth);
    const ano = num(String(body.ano ?? currentYear), currentYear);
    const horasMeta = num(String(body.horasMeta ?? 0));
    if (horasMeta <= 0) throw new ApiRequestError(400, 'A meta deve ser maior que zero.');
    metas[materiaId] = horasMeta;
    const index = desempenho.findIndex(
      (row) => row.materiaId === materiaId && row.mes === mes && row.ano === ano,
    );
    if (index >= 0) {
      desempenho[index] = { ...desempenho[index], horasMeta };
    } else {
      desempenho.push({
        id: desempenho.length + 1,
        usuarioId: currentUser.idUsuario,
        materiaId,
        mes,
        ano,
        horasConcluidas: 0,
        horasMeta,
      });
    }
    return undefined as T;
  }

  // ---- Notificações -----------------------------------------------------
  if (method === 'GET' && /^\/notificacoes\/dia\/\d+$/.test(path)) {
    return dailyNotification() as T;
  }

  if (method === 'GET' && /^\/notificacoes\/tarefas-proximas\/\d+$/.test(path)) {
    return clone(upcoming(3)) as T;
  }

  if (method === 'GET' && /^\/notificacoes\/desempenho\/\d+$/.test(path)) {
    return overallProgress() as T;
  }

  // ---- Relatórios -------------------------------------------------------
  if (method === 'POST' && /^\/relatorios\/periodo\/\d+$/.test(path)) {
    const inicio = q('dataInicio') ?? iso(0);
    const fim = q('dataFim') ?? iso(30);
    return buildReport(inicio, fim) as T;
  }

  if (method === 'POST' && /^\/relatorios\/materia\/\d+$/.test(path)) {
    const materiaId = Number(path.split('/')[3]);
    const inicio = q('mesInicio') ?? iso(0);
    const fim = q('mesFim') ?? inicio;
    return buildReport(inicio, fim, materiaId) as T;
  }

  if (method === 'GET' && /^\/relatorios\/usuario\/\d+\/tempo\/\d+\/\d+$/.test(path)) {
    const parts = path.split('/');
    const mes = Number(parts[5]);
    const ano = Number(parts[6]);
    const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`;
    return buildReport(inicio, inicio) as T;
  }

  throw new ApiRequestError(404, `Rota de demonstração não encontrada: ${method} ${path}`);
}

export function demoWeeklyGoal(): number | null {
  return weeklyGoalHours;
}
