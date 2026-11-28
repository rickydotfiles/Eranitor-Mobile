# AGENTS.md — ERANITOR Mobile

> **Fonte de verdade para qualquer agente ou desenvolvedor que trabalhe neste repositório.**
> Leia este arquivo inteiro antes de implementar. Em caso de conflito, a precedência é:
>
> 1. Código real da API em `../eranitor-api` (comportamento observado).
> 2. Este `agents.md` (regras de produto e contrato do app).
> 3. `docs/design/*` (telas, tokens e medidas, quando entregues).
> 4. `backlog.md` (processo de execução).
> 5. `README.md` / `ANALISE_CRITICA.md` antigos (histórico, **não confiável**).

**Versão:** 1.0 · **Atualizado em:** 2026-11-28
**Repositório do app:** `eranitor-react` (React Native + Expo + TypeScript)
**API:** `../eranitor-api` (Spring Boot, porta 8080) — **não modificar sem autorização explícita**
**Alvo:** Android 16 (API 36), responsivo, telas pixel-perfect

---

## Índice

1. [O produto e o diferencial](#1-o-produto-e-o-diferencial)
2. [Núcleo invariável (P0)](#2-núcleo-invariável-p0)
3. [Fluxo central do usuário](#3-fluxo-central-do-usuário)
4. [Modelo de domínio](#4-modelo-de-domínio)
5. [Regras de negócio](#5-regras-de-negócio)
6. [Contrato da API](#6-contrato-da-api)
7. [Segurança e sessão](#7-segurança-e-sessão)
8. [Regras de apresentação e UX](#8-regras-de-apresentação-e-ux)
9. [Stack e arquitetura do app](#9-stack-e-arquitetura-do-app)
10. [Convenções de código](#10-convenções-de-código)
11. [Definição de pronto](#11-definição-de-pronto)
12. [O que não fazer](#12-o-que-não-fazer)
13. [Glossário](#13-glossário)

---

## 1. O produto e o diferencial

### 1.1 Problema

O estudante tem matérias, tópicos, tarefas, provas, tempo de estudo e metas espalhados. A pergunta real não é “quais são minhas tarefas?”, é:

> **“O que eu estudo hoje?”**

### 1.2 Proposta de valor

O ERANITOR é um **motor de decisão de estudo**, não um gerenciador de tarefas. Ele transforma os dados do estudante em uma **resposta única, ordenada e explicável**: qual tarefa atacar primeiro e por quê.

O backend já entrega o ranking pronto em `GET /tarefas/priorizadas/{usuarioId}`. O app **não recalcula o ranking para exibir** — ele consome, apresenta e explica o ranking do servidor. Cálculos locais existem apenas para pré-visualização, explicação e recursos que a API não expõe (ex.: distribuição de metas).

### 1.3 O diferencial (o que precisa aparecer no produto)

| Diferencial | Como se manifesta no app |
|---|---|
| **Ranking ponderado** | Tarefas pendentes ordenadas por atraso, urgência, dificuldade da matéria e progresso da matéria. |
| **Resposta antes de catálogo** | O dashboard abre com **uma** tarefa principal (“Estude isto agora”), não com uma lista infinita. |
| **Explicabilidade** | A tarefa principal mostra sinais legíveis: “Atrasada há 3 dias”, “Vence em 2 dias”, “Matéria difícil”, “Progresso baixo”. Nunca só um número cru. |
| **Ciclo fechado** | Decidir → estudar → registrar tempo → concluir tarefa → ver progresso → ajustar meta. |
| **Distribuição de esforço** | Meta semanal distribuída entre matérias ativas proporcionalmente à dificuldade. |
| **Honestidade de dados** | “Progresso” é percentual de **tarefas concluídas**. “Desempenho” é **horas vs. meta**. O app nunca mistura os dois rótulos. |

### 1.4 O que o app é e o que não é

**É:** planejador diário, motor de priorização, registro de estudo, acompanhamento de progresso, agenda de provas/trabalhos, relatórios mensais.

**Não é (e não deve fingir ser):**
- rede social, chat, ranking entre alunos;
- plataforma de conteúdo/aulas;
- app de notas ou boletim;
- substituto completo de calendário;
- app com streak/gamificação (não há dados no backend);
- app com push real (não há infraestrutura de push no backend);
- app com upload de avatar, exclusão de conta ou recuperação de senha (não há endpoints).

### 1.5 Princípios de produto

1. **Uma resposta primeiro.** O topo do dashboard responde à pergunta do dia.
2. **Explique sem expor a fórmula.** Mostre os sinais que importam; a nota bruta fica em detalhes opcionais.
3. **Dados reais ou nada.** Nunca preencher gráfico com valor inventado, “demo” ou mock em produção.
4. **Baixo atrito.** Registrar estudo deve levar no máximo 3 toques.
5. **Contexto móvel.** Uso em pé, uma mão, tela pequena, internet instável.
6. **O servidor manda no ranking.** A ordem exibida é a ordem retornada; não reordenar por conta própria.
7. **Erro é estado de tela.** Todo fluxo tem loading, vazio, erro e sucesso desenhados.

---

## 2. Núcleo invariável (P0)

Se qualquer item abaixo quebrar, o app está errado mesmo que “pareça bonito”.

| # | Invariante | Por quê |
|---|---|---|
| P0-1 | **Toda URL com `{usuarioId}` usa o ID do usuário autenticado.** | O backend compara o ID da URL com o token e devolve **403** se divergir. |
| P0-2 | **Nunca inventar endpoint, campo ou status.** | O contrato é fechado; o que não existe vira 404/500. |
| P0-3 | **Datas de calendário são `YYYY-MM-DD` sem timezone.** | `new Date("2026-12-01")` interpreta UTC e pode voltar um dia no Brasil. |
| P0-4 | **O ranking exibido é o do servidor.** | O cálculo local pode divergir; a API é a fonte de verdade. |
| P0-5 | **Após toda mutação, invalidar as queries afetadas.** | Vários POSTs retornam 201/200 **sem corpo**; sem invalidação a tela fica velha. |
| P0-6 | **401 → tentar refresh uma vez; 403 → não tentar refresh; 503 → banner de retry.** | Semânticas diferentes, tratamentos diferentes. |
| P0-7 | **Token só em `expo-secure-store`.** | Nunca AsyncStorage, nunca log, nunca URL. |
| P0-8 | **Progresso = tarefas; desempenho = horas.** | Os nomes da API induzem a erro; o rótulo do app precisa ser honesto. |
| P0-9 | **Toda tela tem estados de loading, vazio, erro e offline.** | O backend pode responder 503 (banco fora) e listas podem vir vazias. |
| P0-10 | **O app não modifica o backend.** | Mudanças de API exigem autorização e uma track separada no backlog. |

---

## 3. Fluxo central do usuário

```
┌──────────────────────────────────────────────────────────────┐
│  DIAGNOSTICAR            DECIDIR              EXECUTAR       │
│  Dashboard          →    Top prioridade   →   Tarefa/tópico  │
│  progresso, prazos       “Estude X agora”     concluir       │
│                                                              │
│        ▲                                          │          │
│        │                                          ▼          │
│  AJUSTAR                 MEDIR                               │
│  metas, matérias    ←    tempo de estudo,                    │
│  relatórios              desempenho, progresso               │
└──────────────────────────────────────────────────────────────┘
```

**Jornada diária esperada:**
1. Abre o app → vê saudação, progresso geral e **a tarefa do dia**.
2. Toca na tarefa → vê detalhes, matéria, prazo e por que ela está no topo.
3. Estuda → registra minutos (exercício/vídeo/apostila) ou conclui a tarefa.
4. Volta ao dashboard → progresso e lista atualizados.
5. À noite, recebe (localmente) um lembrete com a mensagem diária.

---

## 4. Modelo de domínio

### 4.1 Entidades e relações

```
Usuario (idUsuario)
├── 1:N Materia (idMateria)         [nome, ativa, dificuldade 1..5]
│      ├── 1:N Topico (idTopico)    [nome, concluido]
│      ├── 1:N Tarefa (idTarefa)    [titulo, descricao, dataVencimento, cor, concluida]
│      ├── 1:N TempoEstudo (id)     [mes, ano, minutosAtividade/Video/Apostila]
│      └── 1:N Desempenho (id)      [mes, ano, horasConcluidas, horasMeta]
├── 1:N Tarefa
├── 1:N Agenda (id)                 [data, titulo, tipo]
├── 1:N TempoEstudo
└── 1:N Desempenho

Tarefa N:1 Topico (opcional — não configurável pela API atual)
```

### 4.2 Campos que o app recebe (nomes exatos do JSON)

| Recurso | Campo de ID | Demais campos |
|---|---|---|
| Usuário | `idUsuario` | `nome`, `email`, `serie`, `instituicao`, `criadoEm`, `role` |
| Matéria | `idMateria` | `nome`, `ativa`, `dificuldade` |
| Tópico | `idTopico` | `nome`, `concluido` |
| Tarefa (lista) | `idTarefa` | `titulo`, `descricao`, `dataVencimento`, `cor`, `concluida`, `materiaId` |
| Tarefa priorizada | `idTarefa` | acima + `prioridadeCalculada`, `nomeMateria`, `usuarioId` |
| Agenda | `id` | `usuarioId`, `data`, `titulo`, `tipo` |
| Tempo de estudo | `id` | `usuarioId`, `materiaId`, `mes`, `ano`, `minutosAtividade`, `minutosVideo`, `minutosApostila` |
| Desempenho | `id` | `usuarioId`, `materiaId`, `mes`, `ano`, `horasConcluidas`, `horasMeta` |

> ⚠️ **Não uniformize os nomes.** É `idMateria` na matéria, `idTarefa` na tarefa, `idTopico` no tópico, mas `id` na agenda/tempo/desempenho. Um mapper por recurso evita erros.

### 4.3 Campos que **não** existem na resposta

- `UsuarioResponseDTO` **não** inclui `metaSemanalHoras`.
- `TarefaResponseDTO` **não** inclui `topicoId` nem `criadoEm`.
- `MateriaResponseDTO` **não** inclui contagens de tarefas/tópicos.
- `TopicoResponseDTO` **não** inclui `materiaId`.
- Nenhum DTO inclui `prioridadeCalculada` exceto `TarefaPriorizadaDTO`.

O app deve calcular/derivar o que falta a partir de listas já carregadas, ou exibir apenas o que existe.

---

## 5. Regras de negócio

> Formato: **RN-XX** = regra; **App** = consequência obrigatória na interface/código.

### 5.1 Autenticação e sessão

| ID | Regra | App |
|---|---|---|
| RN-A01 | Access token expira em **2 horas** (configurável no backend). | Não confiar no relógio local para “expirou”; reaja ao 401. |
| RN-A02 | Refresh token expira em **30 dias**. | Guardar com segurança; se o refresh falhar, encerrar sessão. |
| RN-A03 | `/auth/refresh` aceita refresh token válido **ou** access token expirado há no máximo **7 dias**. | O app deve enviar o **refresh token**; o fallback de access é do backend. |
| RN-A04 | Refresh token **não** serve como credencial de API (`tipo=refresh` é recusado no filtro). | Nunca usar `refreshToken` no header das chamadas normais. |
| RN-A05 | Não existe logout no servidor nem revogação de token. | Logout = apagar tokens e dados sensíveis locais. |
| RN-A06 | Registro exige senha com **8+ caracteres**, maiúscula, minúscula, número e **um** destes especiais: `! @ # $ % ^ & * + =`. | Validar no cliente com a mesma regex; ponto, hífen e underscore **não** são aceitos. |
| RN-A07 | Registro: `nome` 3–100, `instituicao` 3–150, `serie` 1–20, `email` válido, `password` + `confirmPassword` iguais. | Zod espelhando exatamente; mensagens em pt-BR. |
| RN-A08 | E-mail é único (case-sensitive no banco; o app deve comparar sem diferenciar maiúsculas para UX). | Cadastro duplicado → **409**; mostrar “E-mail já cadastrado”. |
| RN-A09 | Login usa `email` + `password`; credencial inválida → **401** com “Email ou senha inválidos”. | Mensagem genérica; nunca dizer qual campo errou. |
| RN-A10 | Registro **não** autentica automaticamente. | Após 201, voltar ao login com e-mail preenchido e toast de sucesso. |
| RN-A11 | Troca de e-mail exige senha atual e novo e-mail único. | Após sucesso, **forçar logout e novo login** (o `sub` do JWT é o e-mail antigo; o token deixa de resolver). |
| RN-A12 | Troca de senha: senha atual correta, nova ≠ atual, nova = confirmação. O backend **não** reaplica a regex de força na troca. | Validar força no cliente; após sucesso, sugerir (não obrigar) novo login. |
| RN-A13 | Perfil: `nome`, `instituicao` e `serie` são obrigatórios e não podem ser em branco. | Formulário com validação; não enviar campos vazios. |
| RN-A14 | Toda operação valida ownership: o recurso tem que pertencer ao usuário do token. | 403 = “Acesso negado”; não tentar refresh; se persistir, encerrar sessão. |
| RN-A15 | Rotas públicas: `POST /auth/login`, `POST /auth/register`, `POST /auth/refresh`, `/error`, Swagger. Todo o resto exige Bearer. | `/auth/validate` **não** é público. |
| RN-A16 | `GET /auth/validate` retorna texto puro `"Token válido"`, não JSON. | Não usar para bootstrap; usar `GET /usuarios/me`. |
| RN-A17 | Refresh inválido/expirado hoje retorna **500** (bug do backend), não 401. | Qualquer falha no refresh → apagar sessão e ir para login. |
| RN-A18 | 503 no filtro de segurança = banco indisponível, com `Retry-After: 5`. | Não deslogar; mostrar banner “Serviço indisponível” e permitir tentar de novo. |

**Fluxo de refresh (single-flight):**

```
requisição → 401
  ├─ já existe refresh em andamento? → aguarda o mesmo resultado
  ├─ chama POST /auth/refresh com Bearer <refreshToken>
  │    ├─ 2xx → salva novos token/refreshToken → repete a requisição original (1x)
  │    └─ qualquer erro → limpa sessão → redireciona para /login
  └─ se a requisição original já era /auth/refresh → não tenta de novo
```

### 5.2 Usuário e perfil

| ID | Regra | App |
|---|---|---|
| RN-U01 | `GET /usuarios/me` é a fonte de verdade do usuário logado. | Chamar no bootstrap e após editar perfil. |
| RN-U02 | `GET /usuarios/perfil?email=` e `PUT /usuarios/perfil?email=` só funcionam para o próprio e-mail. | Usar o e-mail da sessão; nunca permitir editar e-mail de terceiro. |
| RN-U03 | `PUT /usuarios/perfil` aceita apenas `nome`, `instituicao`, `serie`. | Não enviar `email`, `role`, `idUsuario` ou `senha`. |
| RN-U04 | `POST /usuarios/email?emailAtual=` recebe `{ novoEmail, senhaAtual }`. | Formulário dedicado, com confirmação de senha. |
| RN-U05 | `POST /usuarios/{id}/senha` recebe `{ senhaAtual, novaSenha, confirmarSenha }`. | Erro de senha atual pode vir como 500; traduzir para mensagem amigável. |
| RN-U06 | Não há endpoint de avatar, exclusão de conta, recuperação de senha ou verificação de e-mail. | Não criar telas/fluxos que dependam disso. |
| RN-U07 | `role` é `USER` ou `ADMIN`; não há endpoints de admin. | Não exibir área administrativa. |

### 5.3 Matérias

| ID | Regra | App |
|---|---|---|
| RN-M01 | `nome` obrigatório; único por usuário, **case-insensitive**. | Validar antes de enviar; duplicata no cadastro pode retornar 500 (bug) — tratar como erro genérico e sugerir outro nome. |
| RN-M02 | `dificuldade` obrigatória, inteiro **1..5**. | Picker de 1 a 5 com rótulos (1 Muito fácil … 5 Muito difícil); nunca default silencioso. |
| RN-M03 | No cadastro, o backend **força** `ativa = true`, ignorando o valor enviado. | Não oferecer toggle “ativa” na criação; oferecer na edição. |
| RN-M04 | Desativar = `PUT` com `ativa=false`. A matéria continua existindo e com tarefas. | Ação principal de “remover” deve ser **desativar**; explicar que o histórico é preservado. |
| RN-M05 | `GET /materias/usuario/{id}/ativas` retorna só ativas; `GET /materias/usuario/{id}` retorna todas. | Lista principal mostra todas com filtro “Ativas/Arquivadas”. |
| RN-M06 | Excluir matéria não tem cascade; se houver tarefas/tópicos/registros, o banco pode recusar (500). | Só permitir excluir quando o cliente confirmar que não há dependências; caso contrário, oferecer desativar. |
| RN-M07 | Toda matéria pertence a um usuário; operações validam ownership. | 403 em matéria de terceiro. |

**Regra de exclusão segura (cliente):**
1. Buscar tarefas da matéria (`GET /tarefas/materia/{id}`).
2. Buscar tópicos (`GET /topicos/materia/{id}`).
3. Buscar tempos de estudo (`GET /tempos-estudo/materia/{id}`).
4. Buscar desempenho do mês atual (`GET /desempenho/usuario/{id}/materia/{mid}/periodo/{mes}/{ano}`).
5. Se qualquer lista/valor > 0 → oferecer **desativar**, não excluir.
6. Se tudo vazio → confirmar exclusão definitiva.

### 5.4 Tópicos

| ID | Regra | App |
|---|---|---|
| RN-T01 | `nome` obrigatório, máx. 150, único por matéria, case-insensitive. | Duplicata → 400 “Tópico já existe.” |
| RN-T02 | Cadastro cria `concluido=false`. | Não enviar `concluido` no POST (o DTO de criação só tem `nome`). |
| RN-T03 | `POST /topicos/{id}/concluir` só conclui; **não há endpoint de reabrir**. | Para reabrir, usar `PUT /topicos/{id}/materia/{materiaId}` com `{ nome, concluido: false }`. |
| RN-T04 | `PUT` pode renomear e/ou alterar `concluido`. | Enviar sempre `nome` (obrigatório no DTO) e o `concluido` desejado. |
| RN-T05 | Excluir tópico pode falhar se houver tarefa vinculada (FK), mas a API atual nem permite vincular tarefa a tópico. | Tratar 500 como erro genérico; confirmar antes de excluir. |
| RN-T06 | Ownership é validado pela matéria do tópico. | 403 se o tópico for de matéria de terceiro. |

### 5.5 Tarefas

| ID | Regra | App |
|---|---|---|
| RN-TA01 | Campos obrigatórios na UI: `titulo`, `descricao`, `dataVencimento`, `cor`. O backend **não** aplica `@Valid` nesses endpoints, então a validação é responsabilidade do app. | Zod obrigatório; nunca enviar nulos. |
| RN-TA02 | Título é único por matéria + usuário, case-insensitive. | Duplicata no POST → **409**. No PUT **não há checagem**; validar no cliente para manter consistência. |
| RN-TA03 | Cadastro define `concluida=false` e `criadoEm=hoje` no servidor. | Não enviar `concluida`; não exibir “criado em” (não volta no DTO). |
| RN-TA04 | `PUT /tarefas/{id}` sobrescreve todos os campos; `materiaId` é opcional e, se ausente, mantém a matéria atual. | Enviar o objeto completo; permitir trocar de matéria no editar. |
| RN-TA05 | Concluir/reabrir são ações separadas e idempotentes. | Optimistic update com rollback em erro; invalidar priorizadas, lista, progresso e dashboard. |
| RN-TA06 | Excluir é definitivo. | Confirmação destrutiva com nome da tarefa. |
| RN-TA07 | A lista priorizada exclui tarefas concluídas e tarefas sem matéria. | Se a lista vier vazia, verificar se há tarefas concluídas ou sem matéria antes de dizer “sem tarefas”. |
| RN-TA08 | `cor` é string livre. | Usar paleta fixa de 6–8 cores do design; nunca aceitar hex arbitrário do usuário. |
| RN-TA09 | Não é possível definir `topicoId` na criação/edição (o DTO não tem o campo). | **Não exibir seletor de tópico em tarefa.** `GET /tarefas/topico/{id}` tende a vir vazio. |
| RN-TA10 | `dataVencimento` é `LocalDate` (`YYYY-MM-DD`). | Comparar com “hoje” local; atrasada se `< hoje`; hoje se `= hoje`; próxima se `> hoje`. |
| RN-TA11 | Não existe `GET /tarefas/{id}`. | Navegar com o objeto em params + fallback para a lista em cache; se não achar, refetch da lista. |
| RN-TA12 | Tarefa pode pertencer a matéria inativa. | Continuar exibindo; marcar visualmente “matéria arquivada”. |
| RN-TA13 | Tarefa sem matéria existe no banco, mas não aparece na priorizada. | Evitar criar sem matéria na UI; se existir, mostrar na lista geral com aviso. |

### 5.6 Priorização (o diferencial)

**Fórmula exata do servidor (`PriorizacaoService`):**

```
atraso      = 0 se concluída ou sem data; senão max(0, diasEntre(dataVencimento, hoje))
urgencia    = 0 se sem data ou atrasada
              3 se 0 <= diasAteVencimento <= 3
              2 se 4 <= diasAteVencimento <= 7
              1 se diasAteVencimento > 7
dificuldade = materia.dificuldade (1..5)
progresso   = progressoMateria / 100  (0..1)

prioridade = (atraso * 5) + (urgencia * 3) + 2 * (dificuldade - 1) - (progresso * 2)
```

| ID | Regra | App |
|---|---|---|
| RN-P01 | A prioridade é calculada **no servidor** e retornada em `prioridadeCalculada`. | Exibir a ordem retornada; não reordenar. |
| RN-P02 | Atraso cresce 5 pontos por dia. | Sinal “Atrasada há N dias” em destaque. |
| RN-P03 | Urgência: ≤3 dias = 3; 4–7 dias = 2; >7 dias = 1; atrasada = 0. | Sinal “Vence em N dias” / “Vence hoje”. |
| RN-P04 | Dificuldade entra como `2*(d-1)`: 0, 2, 4, 6, 8. | Sinal “Matéria difícil” quando d ≥ 4. |
| RN-P05 | Progresso **reduz** a prioridade: matérias mais avançadas perdem pontos. | Sinal “Progresso baixo” quando < 30%; não prometer que “quase concluída” sobe. |
| RN-P06 | Concluídas e sem matéria são excluídas da lista priorizada. | Estado vazio específico. |
| RN-P07 | Ordenação decrescente; empates mantêm a ordem estável do servidor. | Não usar sort local. |
| RN-P08 | Sem data de vencimento: atraso 0, urgência 0; ainda pontua por dificuldade e progresso. | UI deve exigir data; se vier sem, mostrar “Sem prazo”. |
| RN-P09 | O app pode recalcular **apenas para explicar** (detalhes), nunca para substituir a ordem. | Se divergir, a UI mostra o valor do servidor; o cálculo local é “estimativa”. |
| RN-P10 | A nota pode ser negativa (matéria fácil, progresso alto, sem prazo). | Não mostrar nota negativa como “prioridade baixa” de forma alarmante; usar sinais. |

**Exemplos trabalhados** (hoje = 2026-11-28):

| Tarefa | Vencimento | Matéria | Progresso | Cálculo | Nota |
|---|---|---|---|---|---|
| A | 2026-11-23 (5 dias atrás) | dificuldade 4 | 20% | 5×5 + 0 + 2×3 − 0,4 | **30,6** |
| B | 2026-11-30 (2 dias) | dificuldade 5 | 0% | 0 + 3×3 + 2×4 − 0 | **17,0** |
| C | 2026-12-08 (10 dias) | dificuldade 3 | 50% | 0 + 1×3 + 2×2 − 1 | **6,0** |

Ordem: A → B → C.

**Como explicar na UI (máximo 2 sinais por card):**
- `atraso > 0` → “Atrasada há {n} dia(s)” (vermelho).
- `diasAteVencimento === 0` → “Vence hoje” (laranja).
- `1..3` → “Vence em {n} dias” (laranja).
- `4..7` → “Vence esta semana” (amarelo).
- `dificuldade >= 4` → “Matéria difícil” (roxo).
- `progresso < 30` → “Pouco explorada” (azul).
- `progresso >= 70` → “Quase concluída” (verde) — mas lembrar: isso **reduz** a prioridade.

Nunca exibir “score 30,6” como informação principal. Se o design pedir transparência, colocar em bottom sheet “Como calculamos”.

### 5.7 Tempo de estudo

| ID | Regra | App |
|---|---|---|
| RN-E01 | `tipo` é exatamente `EXERCICIO`, `VIDEO` ou `APOSTILA` (maiúsculas). | Segmented control com 3 opções e ícones; nunca mandar minúsculo. |
| RN-E02 | `minutos` deve ser inteiro > 0. | Input numérico; chips rápidos 15/30/45/60/90; bloquear 0 e negativo. |
| RN-E03 | `materiaId` é obrigatório e precisa pertencer ao usuário. | Select de matérias ativas (permitir inativas com aviso). |
| RN-E04 | O servidor **força** `mes`/`ano` para o mês/ano de hoje. Não há campo de data. | Registrar apenas “agora”; não oferecer data retroativa. |
| RN-E05 | Não há endpoint de editar ou excluir tempo de estudo. | Antes de salvar, mostrar resumo “45 min de exercício em Matemática” e confirmar; após salvar, não oferecer editar. |
| RN-E06 | O registro tem três campos de minutos; só um é preenchido por registro. | Total = `minutosAtividade + minutosVideo + minutosApostila`. |
| RN-E07 | Listagens vêm sem paginação e sem filtro de período. | Agregar/filtrar no cliente por mês/ano/matéria. |
| RN-E08 | Registro pertence ao usuário e à matéria; ownership é validado. | 403 em matéria de terceiro. |

**Cálculos de exibição:**
- Total do registro: soma dos três campos.
- Total por tipo: soma do campo correspondente.
- Total por matéria: soma dos três campos de todos os registros da matéria.
- Total do mês: filtrar `mes`/`ano` iguais aos selecionados.

### 5.8 Desempenho (horas vs. meta)

| ID | Regra | App |
|---|---|---|
| RN-D01 | `POST /desempenho` **acumula** `horasConcluidas` se já existir registro da matéria/mês/ano. | Após registrar, refetch; não somar localmente para “prever” o total. |
| RN-D02 | Se não existir registro, cria com `horasMeta=0`. | A meta é definida separadamente (`PUT /meta/materia/{id}`). |
| RN-D03 | `horasMeta` deve ser > 0 na definição de meta. | Input de horas inteiras > 0. |
| RN-D04 | Progresso de horas = `horasConcluidas / horasMeta × 100`; se meta ≤ 0, 0%. | Barra/anel com rótulo “X de Y h” e “Z%”. |
| RN-D05 | `GET /desempenho/usuario/{id}/periodo/{mes}/{ano}` retorna uma linha por matéria com `horasConcluidas` e `horasMeta`. | Fonte da tela de desempenho mensal. |
| RN-D06 | `GET /desempenho/usuario/{id}/materia/{mid}/periodo/{mes}/{ano}` agrega e retorna `id=null`. | Usar para detalhe de uma matéria. |
| RN-D07 | Meses válidos 1..12; anos ≥ 1. | Validação no seletor. |
| RN-D08 | `horasConcluidas` pode ser 0; `horasMeta` pode ser 0 (nunca null na resposta agregada). | Tratar 0 como “sem meta”, não como erro. |

**Decisão de sincronização (app):** como não há tela própria de lançamento de desempenho, ao registrar tempo de estudo (`POST /tempos-estudo/{usuarioId}`) o app também tenta enviar `POST /desempenho` no mês/ano atual. A API armazena `horasConcluidas` como **inteiro**, então o app arredonda `minutos / 60` e **não envia nada para sessões abaixo de ~30 min** (elas continuam contando no tempo de estudo, que é exato). O tempo de estudo é a fonte de verdade; a chamada de desempenho é *best-effort* — se falhar (ou for omitida), o lançamento de tempo continua válido. As telas de desempenho sempre releem do servidor (`refetch`) em vez de somar localmente.

### 5.9 Progresso (tarefas)

| ID | Regra | App |
|---|---|---|
| RN-G01 | Progresso geral = `tarefas concluídas / total de tarefas × 100`; 0 se não houver tarefas. | Rótulo **“Progresso (tarefas)”**, nunca “horas”. |
| RN-G02 | Progresso por matéria = mesma conta, restrita à matéria. | Mapa `{materiaId: percentual}`. |
| RN-G03 | Matéria sem tarefas → 0%. | Não exibir “100%” por ausência de dados. |
| RN-G04 | O mapa vem com **chaves string** no JSON (`{"1": 42.5}`). | Converter para número ao indexar; `Number(key)`. |
| RN-G05 | `GET /progresso/usuario/{id}` e `/progresso/materia/{id}` retornam **número cru**, não objeto. | Não esperar `{ progresso: ... }`. |
| RN-G06 | `notificacoes/desempenho` retorna o **mesmo** progresso de tarefas, apesar do nome. | Não rotular como “desempenho de horas”. |
| RN-G07 | Progresso não considera tópicos concluídos. | Não usar tópicos para calcular percentual. |

### 5.10 Metas

| ID | Regra | App |
|---|---|---|
| RN-ME01 | Meta semanal: `PUT /meta/semana/{id}?horas=N`, com N **2..168**. O backend rejeita `<= 1` (a mensagem diz 1–168, mas 1 falha). | Stepper/slider de 2 a 168; explicar “horas por semana”. |
| RN-ME02 | **Não existe GET da meta semanal.** `UsuarioResponseDTO` não devolve `metaSemanalHoras`. | Persistir localmente (AsyncStorage) e exibir “meta definida neste dispositivo”; após reinstalação, pedir novamente. Nunca fingir que leu do servidor. |
| RN-ME03 | Meta mensal por matéria: `PUT /meta/materia/{id}` com `{materiaId, mes, ano, horasMeta}`; horasMeta > 0. | Formulário por matéria + mês; após salvar, refetch do desempenho. |
| RN-ME04 | Distribuição semanal (algoritmo do backend, sem endpoint): proporcional à dificuldade, método do maior resto. | Reimplementar no cliente **exatamente** para pré-visualizar; deixar claro que é sugestão. |
| RN-ME05 | Distribuição considera apenas matérias **ativas**; se não houver, erro. | Estado vazio “Ative ao menos uma matéria”. |
| RN-ME06 | Cada matéria precisa de dificuldade 1..5 para distribuir. | Validar antes de calcular. |
| RN-ME07 | A soma das horas distribuídas deve ser exatamente a meta semanal. | Teste unitário obrigatório. |

**Algoritmo de distribuição (reimplementar fielmente):**

```
peso_i   = dificuldade_i
soma     = Σ peso_i
base_i   = floor(horasTotal * peso_i / soma)
resto_i  = (horasTotal * peso_i) mod soma
faltam   = horasTotal - Σ base_i
ordena por resto DESC, empate por idMateria ASC
para i = 0..faltam-1: base[ordem[i]] += 1
resultado ordenado por nome (case-insensitive)
```

Exemplo: 10 h; A d=5, B d=5, C d=1 → soma 11; bases 4, 4, 0; restos 6, 6, 10; faltam 2 → C +1 (resto 10), A +1 (empate, menor id) → A 5, B 4, C 1.

### 5.11 Agenda

| ID | Regra | App |
|---|---|---|
| RN-AG01 | Evento: `{ data, titulo, tipo }`; `titulo` obrigatório; `data` não é validada no backend. | Exigir data e título no app. |
| RN-AG02 | `tipo` é string livre; o produto usa `Prova`, `Atividade`, `Apresentação`, `Trabalho`. | Enum no cliente + cor por tipo; nunca texto livre. |
| RN-AG03 | `PUT /agenda/{id}` sobrescreve tudo. | Enviar objeto completo. |
| RN-AG04 | `DELETE` retorna 204; evento inexistente pode retornar 500. | Tratar como erro genérico e refetch. |
| RN-AG05 | Não há `GET /agenda/{id}`. | Navegar com o objeto em params + fallback para a lista. |
| RN-AG06 | Listagem não tem filtro de período. | Filtrar por mês no cliente. |
| RN-AG07 | Eventos entram no relatório de período apenas se `data` estiver entre `dataInicio` e `dataFim`. | Usar a mesma janela na tela e no relatório. |
| RN-AG08 | A agenda não se conecta automaticamente a tarefas. | Não sugerir que um evento é uma tarefa; são entidades separadas. |

**Cores sugeridas (confirmar com o design):**

| Tipo | Cor |
|---|---|
| Prova | vermelho |
| Atividade | azul |
| Apresentação | roxo |
| Trabalho | laranja |

### 5.12 Notificações e mensagem diária

| ID | Regra | App |
|---|---|---|
| RN-N01 | Mensagem diária exata: `Você completou {X}% esta semana! Próximas: {títulos separados por ", "}`. Sem tarefas: `... Próximas: sem tarefas próximas`. | Exibir como veio; `X` é arredondado para inteiro (`%.0f`). |
| RN-N02 | “Próximas” = tarefas não concluídas com vencimento de **hoje até hoje+3**, ordenadas por vencimento. | Não incluir atrasadas nessa lista. |
| RN-N03 | Tarefas atrasadas não aparecem em `tarefas-proximas`. | Elas aparecem na priorizada; usar outra seção para atrasadas. |
| RN-N04 | O percentual é o progresso geral de tarefas, não horas. | Rótulo “progresso”. |
| RN-N05 | Não há push real, histórico nem preferências no backend. | Notificação local diária via `expo-notifications`, agendada no dispositivo; buscar a mensagem quando o app abrir. |
| RN-N06 | Android 13+ exige permissão `POST_NOTIFICATIONS`. | Pedir permissão em contexto (após o primeiro uso), com opção “agora não”. |
| RN-N07 | Sem servidor de push, não prometer notificação em tempo real de tarefa criada em outro dispositivo. | Texto honesto nas configurações. |

### 5.13 Relatórios

| ID | Regra | App |
|---|---|---|
| RN-R01 | `POST /relatorios/periodo/{id}?dataInicio=&dataFim=` usa **somente o mês/ano de `dataInicio`** para desempenho e tempo de estudo; eventos usam o intervalo completo. | Não vender “relatório do período” como se agregasse todos os meses. Rotular: “Mês de {mês} + eventos do intervalo”. |
| RN-R02 | `POST /relatorios/materia/{id}?mesInicio=&mesFim=` usa somente o mês/ano de `mesInicio`; não retorna eventos. | Relatório mensal da matéria. |
| RN-R03 | `GET /relatorios/usuario/{id}/tempo/{mes}/{ano}` retorna só tempo de estudo do mês exato. | Relatório de tempo. |
| RN-R04 | `RelatorioDTO` = `{ periodo, desempenho[], tempoEstudo[], eventos[] }`. | Tipar e renderizar seções condicionais (lista vazia = esconder/seção vazia). |
| RN-R05 | Os endpoints de relatório são **POST com query params**, sem corpo. | Não enviar body; não usar GET. |
| RN-R06 | `dataInicio`/`dataFim` e `mesInicio`/`mesFim` são `YYYY-MM-DD`. | Validar formato; enviar URL-encoded. |
| RN-R07 | O rótulo `periodo` vem do servidor como `"{inicio} a {fim}"` ou `"{mes}/{ano}"`. | Exibir como veio; não recalcular. |

**Decisão de UX para relatórios:** o seletor de período deve ser **mensal** (mês/ano) para desempenho e tempo; para eventos, permitir intervalo dentro do mês. Evita prometer agregação que o backend não faz.

### 5.14 Regras transversais de dados

| ID | Regra | App |
|---|---|---|
| RN-X01 | Listas não têm paginação, busca ou ordenação no servidor. | Filtrar/ordenar no cliente; usar `FlatList` virtualizada; nunca renderizar tudo com `map` em tela longa. |
| RN-X02 | `POST` de matéria/tópico/tarefa retorna **201 sem corpo**. | Invalidar queries e refetch; não esperar objeto criado. |
| RN-X03 | `PUT` de meta e de tarefa/tópico retorna **200 sem corpo**. | Idem. |
| RN-X04 | `DELETE` retorna **204**. | Remover do cache de forma otimista + invalidar. |
| RN-X05 | Erros seguem `{ status, message, timestamp, errors? }`. | `errors` é lista de `"campo: mensagem"`; mapear para o formulário quando possível. |
| RN-X06 | `timestamp` é `LocalDateTime` sem timezone. | Não converter para UTC; exibir apenas se necessário. |
| RN-X07 | Não há versionamento (`/api/v1`); tudo na raiz. | Base URL sem prefixo. |
| RN-X08 | CORS não afeta app nativo; afeta Expo Web. | Se testar web, usar proxy ou configurar origem no backend (requer autorização). |

---

## 6. Contrato da API

### 6.1 Convenções gerais

| Item | Valor |
|---|---|
| Base URL (dev, emulador Android) | `http://10.0.2.2:8080` |
| Base URL (dev, device físico) | `http://<IP_DA_LAN>:8080` |
| Base URL (dev, `adb reverse`) | `http://localhost:8080` |
| Prefixo | **nenhum** (sem `/api`, sem `/v1`) |
| Auth | `Authorization: Bearer <accessToken>` |
| Content-Type | `application/json` |
| Datas | `YYYY-MM-DD` (LocalDate), sem timezone |
| Data-hora | ISO local, ex.: `2026-11-28T14:03:12.123` |
| Erro | `{ "status": 400, "message": "...", "timestamp": "...", "errors": ["campo: msg"] }` |
| Sucesso sem corpo | 201/200/204 conforme endpoint |

**Configuração de desenvolvimento no Android:**
- Emulador: `10.0.2.2` aponta para o host.
- Device físico: usar IP da máquina na mesma rede.
- Alternativa limpa: `adb reverse tcp:8080 tcp:8080` e usar `http://localhost:8080`.
- Android bloqueia HTTP em release; em dev, habilitar cleartext **apenas** no perfil de desenvolvimento.

### 6.2 Catálogo de endpoints

#### Auth

| Método | Caminho | Auth | Corpo | Sucesso | Erros relevantes |
|---|---|---|---|---|---|
| POST | `/auth/login` | não | `{ email, password }` | 200 `LoginResponse` | 401 credencial; 503 banco |
| POST | `/auth/register` | não | `RegisterDTO` | 201 `{status,message}` | 400 validação; 409 e-mail/senha |
| GET | `/auth/validate` | sim | — | 200 texto `"Token válido"` | 401 |
| POST | `/auth/refresh` | Bearer refresh/access | — | 200 `LoginResponse` | 500 token inválido (bug); 503 |

#### Usuários

| Método | Caminho | Auth | Corpo | Sucesso |
|---|---|---|---|---|
| GET | `/usuarios/me` | sim | — | 200 `UsuarioResponse` |
| GET | `/usuarios/perfil?email=` | sim | — | 200 `UsuarioResponse` |
| PUT | `/usuarios/perfil?email=` | sim | `{ nome, instituicao, serie }` | 200 `UsuarioResponse` |
| POST | `/usuarios/email?emailAtual=` | sim | `{ novoEmail, senhaAtual }` | 204 |
| POST | `/usuarios/{id}/senha` | sim | `{ senhaAtual, novaSenha, confirmarSenha }` | 204 |
| GET | `/usuarios/login/{login}` | sim | — | 200 `UsuarioResponse` (login = e-mail) |

#### Matérias

| Método | Caminho | Corpo | Sucesso |
|---|---|---|---|
| GET | `/materias/usuario/{usuarioId}` | — | 200 `MateriaResponse[]` |
| GET | `/materias/usuario/{usuarioId}/ativas` | — | 200 `MateriaResponse[]` |
| POST | `/materias/usuario/{usuarioId}` | `{ nome, ativa, dificuldade }` | 201 vazio |
| PUT | `/materias/{id}/usuario/{usuarioId}` | `{ nome, ativa, dificuldade }` | 200 `MateriaResponse` |
| DELETE | `/materias/{id}` | — | 204 |

#### Tópicos

| Método | Caminho | Corpo | Sucesso |
|---|---|---|---|
| GET | `/topicos/materia/{materiaId}` | — | 200 `TopicoResponse[]` |
| POST | `/topicos/materia/{materiaId}` | `{ nome }` | 201 vazio |
| PUT | `/topicos/{id}/materia/{materiaId}` | `{ nome, concluido }` | 200 vazio |
| POST | `/topicos/{id}/concluir` | — | 200 vazio |
| DELETE | `/topicos/{id}` | — | 204 |

#### Tarefas

| Método | Caminho | Corpo | Sucesso |
|---|---|---|---|
| GET | `/tarefas/priorizadas/{usuarioId}` | — | 200 `TarefaPriorizada[]` |
| GET | `/tarefas/usuario/{usuarioId}` | — | 200 `TarefaResponse[]` |
| GET | `/tarefas/materia/{materiaId}` | — | 200 `TarefaResponse[]` |
| GET | `/tarefas/topico/{topicoId}` | — | 200 `TarefaResponse[]` (normalmente vazio) |
| POST | `/tarefas/{usuarioId}/materia/{materiaId}` | `{ titulo, descricao, dataVencimento, cor }` | 201 vazio |
| PUT | `/tarefas/{id}` | `{ titulo, descricao, dataVencimento, cor, materiaId? }` | 200 vazio |
| POST | `/tarefas/{id}/concluir` | — | 200 vazio |
| POST | `/tarefas/{id}/reabrir` | — | 200 vazio |
| DELETE | `/tarefas/{id}` | — | 204 |

#### Agenda

| Método | Caminho | Corpo | Sucesso |
|---|---|---|---|
| GET | `/agenda/usuario/{usuarioId}` | — | 200 `Agenda[]` |
| POST | `/agenda/{usuarioId}` | `{ data, titulo, tipo }` | 201 `Agenda` |
| PUT | `/agenda/{id}` | `{ data, titulo, tipo }` | 200 `Agenda` |
| DELETE | `/agenda/{id}` | — | 204 |

#### Tempo de estudo

| Método | Caminho | Corpo | Sucesso |
|---|---|---|---|
| POST | `/tempos-estudo/{usuarioId}` | `{ tipo, minutos, materiaId }` | 201 `TempoEstudo` |
| GET | `/tempos-estudo/usuario/{usuarioId}` | — | 200 `TempoEstudo[]` |
| GET | `/tempos-estudo/materia/{materiaId}` | — | 200 `TempoEstudo[]` |

#### Desempenho

| Método | Caminho | Corpo | Sucesso |
|---|---|---|---|
| POST | `/desempenho` | `{ usuarioId, materiaId, mes, ano, horasConcluidas }` | 201 `Desempenho` |
| GET | `/desempenho/usuario/{usuarioId}/periodo/{mes}/{ano}` | — | 200 `Desempenho[]` |
| GET | `/desempenho/usuario/{usuarioId}/materia/{materiaId}/periodo/{mes}/{ano}` | — | 200 `Desempenho` |

#### Progresso

| Método | Caminho | Sucesso |
|---|---|---|
| GET | `/progresso/usuario/{usuarioId}` | 200 `number` |
| GET | `/progresso/usuario/{usuarioId}/materias` | 200 `{ [materiaId: string]: number }` |
| GET | `/progresso/materia/{materiaId}` | 200 `number` |

#### Metas

| Método | Caminho | Corpo/Query | Sucesso |
|---|---|---|---|
| PUT | `/meta/semana/{usuarioId}?horas=N` | query | 200 vazio |
| PUT | `/meta/materia/{usuarioId}` | `{ materiaId, mes, ano, horasMeta }` | 200 vazio |

#### Notificações

| Método | Caminho | Sucesso |
|---|---|---|
| GET | `/notificacoes/dia/{usuarioId}` | 200 `{ mensagem, desempenho, tarefasProximas[] }` |
| GET | `/notificacoes/tarefas-proximas/{usuarioId}` | 200 `TarefaResponse[]` |
| GET | `/notificacoes/desempenho/{usuarioId}` | 200 `number` |

#### Relatórios

| Método | Caminho | Query | Sucesso |
|---|---|---|---|
| POST | `/relatorios/periodo/{usuarioId}` | `dataInicio`, `dataFim` | 200 `Relatorio` |
| POST | `/relatorios/materia/{materiaId}` | `mesInicio`, `mesFim` | 200 `Relatorio` |
| GET | `/relatorios/usuario/{usuarioId}/tempo/{mes}/{ano}` | — | 200 `Relatorio` |

### 6.3 Tipos TypeScript de referência

```ts
export type UsuarioRole = 'ADMIN' | 'USER';

export interface UsuarioResponse {
  idUsuario: number;
  nome: string;
  email: string;
  serie: string;
  instituicao: string;
  criadoEm: string;       // ISO local date-time
  role: UsuarioRole;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
  usuario: UsuarioResponse;
}

export interface MateriaResponse {
  idMateria: number;
  nome: string;
  ativa: boolean;
  dificuldade: number;    // 1..5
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
  dataVencimento: string; // YYYY-MM-DD
  cor: string;
  concluida: boolean;
  materiaId: number | null;
}

export interface TarefaPriorizada extends TarefaResponse {
  prioridadeCalculada: number;
  nomeMateria: string | null;
  usuarioId: number;
}

export interface Agenda {
  id: number;
  usuarioId: number;
  data: string;           // YYYY-MM-DD
  titulo: string;
  tipo: string;
}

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

export interface Desempenho {
  id: number | null;
  usuarioId: number;
  materiaId: number;
  mes: number;
  ano: number;
  horasConcluidas: number;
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
  eventos: Agenda[];
}

export interface DistribuicaoMateria {
  materiaId: number;
  nomeMateria: string;
  dificuldade: number;
  horasSugeridas: number;
}

export interface ApiError {
  status: number;
  message: string;
  timestamp: string;
  errors?: string[];
}
```

> `TarefaPriorizada` herda `materiaId` de `TarefaResponse`, mas o servidor sempre preenche porque a priorizada exclui tarefas sem matéria.

### 6.4 Quirks do contrato (não “corrigir” no cliente)

| # | Comportamento real | Consequência |
|---|---|---|
| Q1 | `POST /materias` duplicada retorna **500** (service lança `RuntimeException`; controller só captura `IllegalArgumentException`). | Validar nome no cliente; em 500, mostrar erro genérico + sugestão. |
| Q2 | `POST /usuarios/{id}/senha` com senha atual errada retorna **500**. | Pré-validar confirmação/força; em 500, mensagem “Verifique a senha atual”. |
| Q3 | `POST /auth/refresh` inválido retorna **500**. | Tratar como falha de sessão e deslogar. |
| Q4 | `PUT /agenda/{id}` e `DELETE /agenda/{id}` inexistente retornam **500**. | Tratar como erro genérico + refetch. |
| Q5 | `POST /tarefas` com matéria inexistente retorna **409** (“Matéria não encontrada”). | Não assumir que 409 é só duplicata. |
| Q6 | `PUT /tarefas/{id}` qualquer erro retorna **404**. | Não confiar no status para distinguir; usar mensagem. |
| Q7 | `POST /desempenho` erros de runtime retornam **409**. | Idem. |
| Q8 | `POST /relatorios/*` são POST **com query params** e sem body. | Não enviar JSON. |
| Q9 | `GET /progresso/usuario/{id}/materias` retorna chaves string. | Converter. |
| Q10 | `POST` de matéria/tópico/tarefa retorna 201 **sem corpo**. | Invalidar + refetch. |
| Q11 | `GET /tarefas/topico/{id}` existe, mas a API não permite criar vínculo. | Não construir feature em cima disso. |
| Q12 | `GET /usuarios/login/{login}` usa e-mail no path; pontos precisam de encode. | `encodeURIComponent`. |
| Q13 | `GET /auth/validate` retorna texto puro. | Não parsear como JSON. |
| Q14 | Não há `GET /tarefas/{id}`, `/materias/{id}`, `/topicos/{id}`, `/agenda/{id}`. | Navegação por params + cache. |
| Q15 | Não há paginação/filtros. | Virtualizar e filtrar no cliente. |

### 6.5 Lacunas da API e workarounds obrigatórios

| Lacuna | Impacto | Workaround no app | Correção opcional no backend |
|---|---|---|---|
| Sem `GET` da meta semanal | Não é possível ler a meta após reinstalar | Persistir localmente; UI honesta | `GET /meta/semana/{id}` |
| Distribuição sem endpoint | Não dá para pedir ao servidor | Reimplementar o algoritmo (RN-ME04) | `POST /meta/distribuicao/{id}?horas=` |
| `TarefaDTO` sem `topicoId` | Não vincular tarefa a tópico | Não exibir seletor de tópico | Adicionar `topicoId` ao DTO + mapper |
| Sem `GET` por id | Deep link/refresh perde o objeto | Params + cache + refetch da lista | `GET /tarefas/{id}` etc. |
| Sem paginação | Listas grandes pesadas | `FlatList`, filtros client-side | `page/size` |
| Tempo de estudo força mês atual | Não registrar retroativo | Registrar “agora” | Campo `data` no DTO |
| Relatório ignora fim do período | Período enganoso | Seletor mensal + rótulo correto | Consultas por intervalo |
| Sem push real | Notificação só local | `expo-notifications` local | FCM/APNs + scheduler |
| Delete de matéria sem cascade | 500 com dependências | Desativar como ação principal | Cascade/soft delete |
| 201 sem corpo | Cliente precisa refetch | Invalidação de queries | Retornar recurso criado |
| `cor`/`tipo` livres | Dados inconsistentes | Enums no cliente | Validar no backend |
| Sem admin endpoints | Área admin impossível | Não implementar | Endpoints `/admin/**` |

### 6.6 Contrato de erros e mensagens

| Status | Significado | Ação do app |
|---|---|---|
| 400 | Validação/campo/regra de negócio | Mostrar `message`; mapear `errors` para campos. |
| 401 | Sem token / token inválido / expirado | Tentar refresh 1x; se falhar, logout. |
| 403 | Ownership / role | “Acesso negado”; não refresh; se persistir, logout. |
| 404 | Recurso não encontrado | Estado “não encontrado” + voltar. |
| 409 | Conflito (duplicata etc.) | Mostrar mensagem; focar campo. |
| 500 | Erro interno (inclui quirks Q1–Q7) | Mensagem genérica + “Tentar de novo”; log sanitizado. |
| 503 | Banco indisponível | Banner com `Retry-After`; **não** deslogar. |

**Normalização no cliente:**

```ts
type NormalizedError = {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
  retryAfterSeconds?: number;
};
```

Regras:
- Se o corpo não for JSON (ex.: 502 de proxy), usar mensagem padrão por status.
- Nunca exibir stack, URL interna ou token.
- `errors` vem como `"campo: mensagem"`; dividir no primeiro `:`.

---

## 7. Segurança e sessão

### 7.1 Armazenamento

- `accessToken` e `refreshToken` em `expo-secure-store` (Keychain/Keystore).
- Usuário (nome, e-mail, id) pode ir para AsyncStorage, mas **nunca** senha/token.
- Limpar tudo no logout e em caso de 401/403 irrecuperável.
- Não logar tokens, senhas ou headers em console/crashlytics.

### 7.2 Regras de autorização

- O app só conhece o próprio `idUsuario`. Não há seletor de usuário.
- Toda chamada com `{usuarioId}` usa `session.usuario.idUsuario`.
- Toda chamada com `{materiaId}`/`{topicoId}`/`{id}` deve ter vindo de uma lista do próprio usuário.
- 403 é sinal de bug de navegação/estado, não de “tentar de novo”.

### 7.3 Deep links

- Rotas de detalhe devem funcionar com ID: buscar no cache; se ausente, refetch da lista e localizar.
- Não colocar token em deep link.
- Validar IDs (numéricos positivos) antes de montar URL.

### 7.4 Privacidade

- Não coletar dados além do que a API fornece.
- Não enviar analytics com e-mail/nome sem consentimento.
- Logs de erro devem omitir PII.

---

## 8. Regras de apresentação e UX

### 8.1 Hierarquia do dashboard

1. Saudação + mensagem diária (`/notificacoes/dia`).
2. **Card principal**: tarefa nº 1 da priorizada, com matéria, prazo, 2 sinais e CTA “Concluir”/“Abrir”.
3. Próximas 2 tarefas priorizadas.
4. Anel de progresso geral (“X% das tarefas”).
5. Próximos 3 dias (`/notificacoes/tarefas-proximas`).
6. Ações rápidas: registrar estudo, nova tarefa, novo evento.

### 8.2 Estados obrigatórios por tela

| Estado | Padrão |
|---|---|
| Loading inicial | Skeleton com a mesma geometria do conteúdo (não spinner de tela cheia, exceto bootstrap). |
| Refresh | Pull-to-refresh + indicador discreto. |
| Vazio | Ilustração/ícone + título + 1 frase + CTA primário. |
| Erro | Mensagem curta + “Tentar de novo”; preservar dados antigos se houver. |
| Offline | Banner “Sem conexão” + dados em cache (somente leitura). |
| 503 | Banner “Serviço indisponível” + retry após `Retry-After`. |
| Desabilitado | Motivo visível (não só botão cinza). |

### 8.3 Números, rótulos e formatação

| Dado | Formato |
|---|---|
| Progresso | `42%` (0 casas), rótulo “das tarefas” |
| Horas | `2,5 h` ou `2h30` (definir no design; manter consistência) |
| Minutos | `45 min`; totais grandes `3 h 20 min` |
| Prioridade bruta | 1 casa decimal, somente em detalhes |
| Datas | `dd/MM` no card; `dd 'de' MMMM` em detalhe; `EEEE` em agenda |
| Prazo | “Hoje”, “Amanhã”, “Em 3 dias”, “Atrasada há 2 dias” |
| Mês/ano | `novembro de 2026` (pt-BR) |

### 8.4 Cores semânticas

- Vermelho: atrasada/erro/destrutivo.
- Laranja: vence hoje/até 3 dias.
- Amarelo: esta semana.
- Verde: concluída/sucesso.
- Azul: informativo/ação primária.
- Roxo: dificuldade.
- Cinza: desativado/arquivado.

As cores exatas vêm dos tokens do design; esta tabela é semântica, não hex.

### 8.5 Acessibilidade

- Alvo de toque mínimo **48×48 dp**.
- `accessibilityLabel` em ícones e ações.
- `accessibilityRole` correto (`button`, `checkbox`, `header`, `progressbar`).
- Contraste mínimo 4.5:1 para texto normal.
- Não desabilitar `allowFontScaling`; suportar fonte até 200%.
- Não comunicar estado só por cor; usar texto/ícone.
- Respeitar “reduzir movimento”.

### 8.6 Pixel-perfect

- Baseline de referência: **360×800 dp** (definido na Wave 0; ajustar se o arquivo de telas disser outro).
- Tolerância: espaçamento/tamanho ±2 dp; cores e tipografia exatas.
- Sem números mágicos: tudo via tokens (`spacing`, `radius`, `fontSize`, `lineHeight`).
- Layout com `flex`, `gap`, `padding`; evitar `width` fixa em containers.
- Comparar screenshots no emulador API 36 com overlay 50%.
- Testar com `fontScale` 1.0, 1.3 e 2.0; sem truncamento ou sobreposição.

### 8.7 Responsividade

| Faixa | Largura | Comportamento |
|---|---|---|
| Compact | < 600 dp | 1 coluna, bottom tabs, cards full-width |
| Medium | 600–839 dp | 1–2 colunas, conteúdo centralizado, max-width |
| Expanded | ≥ 840 dp | 2 colunas, navigation rail se o design permitir, max-width 720–840 dp |

- Usar `useWindowDimensions()` (nunca `Dimensions.get` estático).
- Suportar rotação sem quebrar; se o design for portrait-only, ao menos não cortar conteúdo.
- Teclado: `KeyboardAvoidingView` + `softwareKeyboardLayoutMode: "resize"`; inputs visíveis ao focar.

### 8.8 Android 16 (API 36)

- `targetSdkVersion 36`.
- **Edge-to-edge obrigatório**: `SafeAreaProvider`, `useSafeAreaInsets`; padding de status/navigation bar.
- Não desenhar atrás de câmera/cutout sem inset.
- Predictive back: não interceptar o gesto; usar o back do React Navigation.
- Permissão de notificação em runtime (Android 13+).
- Evitar alarmes exatos; notificação diária inexata é suficiente.
- Garantir suporte a páginas de 16 KB nas libs nativas (Expo SDK atual).
- Testar em emulador Pixel com API 36, incluindo gestos e teclado.

---

## 9. Stack e arquitetura do app

### 9.1 Decisões (ADRs)

| Área | Decisão final | Motivo |
|---|---|---|
| Runtime | Expo SDK 58 (managed) + React Native 0.88 + TypeScript strict | Velocidade, builds Android, SecureStore, Notifications. |
| Navegação | **React Navigation v7 native stack** (não Expo Router) | Controle total do fluxo auth/app e do splash; sem file-based routing. |
| Design system | **Componentes próprios M3 Expressive** (não React Native Paper) | Fidelidade pixel-perfect às telas de `Telas/` e controle de forma/cor. |
| Server state | TanStack Query v5 | Cache, retry, invalidação e updates otimistas. |
| Client state | Zustand | Sessão, meta semanal e preferências locais. |
| HTTP | Axios + interceptors | Refresh single-flight e normalização de erro. |
| Forms | React Hook Form + Zod | Validação espelhando o backend. |
| Storage seguro | `expo-secure-store` (nativo) / AsyncStorage (web) | Tokens fora do AsyncStorage no device. |
| Storage local | `@react-native-async-storage/async-storage` | Meta semanal, preferências, cache de usuário. |
| Fontes | `@expo-google-fonts/roboto` | Roboto 400/500/700/900, tipografia Material. |
| Datas | `date-fns` + locale `ptBR` | Parsing local seguro e formatação. |
| Calendário | **`src/components/Calendar.tsx` próprio** | Controle do range de dois meses da Agenda e do DateField. |
| Gráficos | **SVG próprio (`DonutChart`) + Views (`BarChart`)** | Sem dependência pesada; fidelidade ao anel e barras das telas. |
| Ícones | **`src/components/Icon.tsx` próprio (SVG)** | Conjunto enxuto e consistente com o design. |
| Animação | `Animated` (nativo) + Reanimated instalado | Splash/fade e microinterações; sem uso intensivo de worklets. |
| Notificações | `expo-notifications` (lembrete local diário 19h) | Não existe push real no backend. |
| Demo | `EXPO_PUBLIC_DEMO=1` com fixtures em memória | Explorar o app sem API; produção usa a API real por padrão. |
| Testes | Scripts configurados (`jest --passWithNoTests`) | Sem suíte implementada ainda; typecheck + bundle são o gate atual. |
| Build | `expo export` / EAS Build | Android 16 (API 36), versionamento e perfis. |

> Qualquer troca exige ADR em `docs/adr/` e aprovação do usuário.

### 9.2 Estrutura de pastas (real)

```
App.tsx                       # providers, fontes, hydrate, splash, cache clear
index.ts                      # gesture-handler + registerRootComponent
babel.config.js               # babel-preset-expo (+ worklets/reanimated)
app.json                      # config Expo (plugin de splash, permissões)
src/
  api/
    client.ts                 # axios + refresh single-flight + demo switch
    demo.ts                   # fixtures em memória (EXPO_PUBLIC_DEMO=1)
    endpoints.ts              # 1 objeto por recurso
    errors.ts                 # normalização + fieldErrors
    queryKeys.ts              # factory de query keys
    types.ts                  # DTOs + constantes (TASK_COLORS, AGENDA_TYPES...)
  components/
    Calendar.tsx              # calendário custom (range, marked dates)
    DateField.tsx             # input de data com modal
    Icon.tsx                  # ícones SVG
    MonthSelector.tsx         # seletor de mês
    TaskCard.tsx              # card de tarefa com sinais de prioridade
    layout/                   # Screen, AppHeader, SectionTitle, Divider
    ui/                       # AppText, Button, IconButton, TextField, Card,
                              # ProgressBar, DonutChart, BarChart, Chip,
                              # SegmentedControl, Badge, Banner, EmptyState,
                              # ErrorState, Skeleton, AppModal
  hooks/
    queries.ts                # todos os useQuery
    mutations.ts              # auth, CRUD, concluir/reabrir, estudo, metas
  lib/
    dates.ts                  # parse/format/range/calendar helpers
    distribution.ts           # algoritmo de distribuição de horas
    notifications.ts          # lembrete local diário
    numbers.ts                # clamp, ratio, percent, formatNumber
    priority.ts               # espelho da fórmula de prioridade (explicação)
    progress.ts               # progresso de tarefas e mapas
    secureStorage.ts          # SecureStore/AsyncStorage abstraction
  navigation/
    RootNavigator.tsx         # auth stack vs app stack + splash gate
    types.ts                  # RootStackParamList (rotas e params)
  screens/                    # 20 telas, uma por arquivo
    SplashScreen.tsx
    LoginScreen.tsx
    RegisterScreen.tsx
    ForgotPasswordScreen.tsx
    HomeScreen.tsx
    MenuScreen.tsx
    AgendaScreen.tsx
    TasksScreen.tsx
    TaskFormScreen.tsx
    StudyTimeScreen.tsx
    StudyTotalScreen.tsx
    PercentageScreen.tsx
    PerformanceScreen.tsx
    SubjectsScreen.tsx
    SubjectFormScreen.tsx
    SubjectDetailScreen.tsx
    AccountScreen.tsx
    EditProfileScreen.tsx
    ChangePasswordScreen.tsx
    WeeklyGoalScreen.tsx
  stores/
    session.ts                # tokens, usuário, hydrate/signIn/signOut
    preferences.ts            # meta semanal, notificações
  theme/
    index.ts
    tokens.ts                 # cores, spacing, radius, elevação, motion
    typography.ts             # escala M3 + Roboto
assets/
Telas/                        # 11 referências visuais (fonte de verdade)
agents.md
backlog.md
```

### 9.3 Camadas e fronteiras

```
Tela (app/) 
  → hook de feature (useTarefasPriorizadas)
    → endpoint tipado (src/api/endpoints/tarefas.ts)
      → client (axios + auth + erro)
        → API

Tela → componentes de UI (sem regra de negócio)
Tela → store (somente estado local/sessão)
```

Regras:
- Tela **não** chama `axios` direto.
- Tela **não** contém fórmula de prioridade/distribuição; isso fica em `src/lib`.
- Endpoint **não** conhece React.
- Componente de UI **não** conhece API.
- Um arquivo por hook de query/mutation, nomeado pelo caso de uso.

### 9.4 Query keys (padrão)

```ts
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
  relatorioPeriodo: (uid: number, inicio: string, fim: string) => ['relatorios', 'periodo', uid, inicio, fim] as const,
  relatorioMateria: (materiaId: number, inicio: string, fim: string) => ['relatorios', 'materia', materiaId, inicio, fim] as const,
  relatorioTempo: (uid: number, mes: number, ano: number) => ['relatorios', 'tempo', uid, mes, ano] as const,
};
```

**Mapa de invalidação:**

| Mutação | Invalidar |
|---|---|
| criar/editar/desativar/excluir matéria | `materias`, `materiasAtivas`, `progressoMaterias`, `priorizadas` |
| criar/editar/concluir/excluir tópico | `topicos(materiaId)`, `materias` (contagens derivadas) |
| criar/editar/concluir/reabrir/excluir tarefa | `tarefas`, `tarefasPorMateria`, `priorizadas`, `progresso`, `progressoMaterias`, `notificacaoDia`, `proximas` |
| registrar tempo de estudo | `tempo`, relatórios de tempo, `desempenho` (se aplicável) |
| registrar desempenho/meta | `desempenho`, `progresso` (horas não afeta progresso de tarefas, mas a tela pode combinar) |
| criar/editar/excluir evento | `agenda`, relatório de período |
| editar perfil | `me` |
| trocar e-mail | limpar sessão |
| trocar senha | manter sessão; opcional logout |

### 9.5 Sessão (store)

```ts
type SessionState = {
  status: 'bootstrapping' | 'authenticated' | 'unauthenticated';
  usuario: UsuarioResponse | null;
  accessToken: string | null;
  refreshToken: string | null;
  signIn: (res: LoginResponse) => Promise<void>;
  signOut: () => Promise<void>;
  hydrate: () => Promise<void>;
  setTokens: (access: string, refresh: string) => Promise<void>;
};
```

- `hydrate` no `_layout` raiz; mostra splash até decidir.
- `signOut` limpa SecureStore, AsyncStorage de sessão e cache do QueryClient.
- Nunca persistir `usuario` como fonte de verdade; `GET /me` revalida.

### 9.6 Tratamento de datas

```ts
// correto: interpreta como data local
export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// errado: new Date('2026-12-01') → UTC → pode voltar 1 dia
```

- `toApiDate(date)` → `YYYY-MM-DD` local.
- `daysUntil(iso)` → diferença em dias de calendário, sem horas.
- `formatDate(iso, 'dd/MM')`.
- Nunca usar `toISOString().slice(0,10)` para datas de calendário (UTC).

### 9.7 Offline e retry

- Leitura: cache do TanStack Query com `staleTime` por recurso (30–60s).
- Escrita: sem fila offline; se falhar, manter formulário e permitir retry.
- Queries: `retry: 1`; mutations: `retry: 0` (evita duplicar escrita).
- Timeout de rede: 15s; mensagem “A conexão demorou demais”.
- `refetchOnWindowFocus: false`; pull-to-refresh explícito nas telas.
- Cache é limpo no logout (`queryClient.clear()` em `App.tsx`).

### 9.8 Variáveis de ambiente

```bash
# URL da API (emulador Android aponta para o host)
EXPO_PUBLIC_API_URL=http://10.0.2.2:8080

# Modo demonstração com fixtures em memória (dev apenas)
EXPO_PUBLIC_DEMO=1
```

- `EXPO_PUBLIC_API_URL` sem barra no final.
- Sem `EXPO_PUBLIC_DEMO` (ou `=0`), o app usa a API real.
- Credenciais demo: `demo@eranitor.app` / `demo1234`.
- Perfis EAS: `development`, `preview`, `production`.
- Produção deve usar HTTPS.
- Nunca commitar `.env` com segredo; `EXPO_PUBLIC_*` é público por definição.

### 9.9 Como rodar

```bash
npm install
npx expo start                 # Expo Go / dev server

# Emulador Android (API em http://10.0.2.2:8080)
npm run android

# Sem backend, com dados de demonstração
EXPO_PUBLIC_DEMO=1 npx expo start --clear

# Verificações usadas como gate
npx tsc --noEmit
npx expo-doctor
npx expo export --platform android
```

- Device físico: `EXPO_PUBLIC_API_URL=http://<IP_DA_LAN>:8080` ou `adb reverse tcp:8080 tcp:8080`.
- A API precisa estar rodando em `../eranitor-api` (porta 8080) para o modo real.
- `babel-preset-expo` é devDependency obrigatória (Babel não resolve o preset aninhado do Expo).

### 9.10 Paleta final (extraída de `Telas/`)

| Token | Hex | Uso |
|---|---|---|
| `background` / `surface` | `#FFF5E8` | Fundo creme de todas as telas. |
| `primary` / `onBackground` | `#101A2B` | Cards escuros, pills, títulos e texto. |
| `onPrimary` | `#FFF5E8` | Texto sobre navy. |
| `secondary` | `#95C5EB` | Azul claro de destaque, barras e progresso. |
| `secondaryContainer` | `#D6E9F8` | Chips e ícones suaves. |
| `outline` | `#79747E` | Contornos neutros. |
| `outlineVariant` | `#CAC4D0` | Divisórias e trilhas. |
| `surfaceContainer` | `#F7F2FA` | Superfícies de lista. |
| `surfaceContainerHigh` | `#F0E7DB` | Segmentos e skeletons. |
| `tertiary` | `#C6C0BB` | Cinza quente auxiliar. |
| `error` | `#B3261E` | Erros e ações destrutivas. |
| `success` | `#2E7D32` | Conclusões. |

Cores semânticas de sinal (prazo/dificuldade) em `colors.signal` (§8.4).

### 9.11 Verificação executada

| Gate | Resultado |
|---|---|
| `npx tsc --noEmit` | Sem erros. |
| `npx expo-doctor` | 20/20 checks. |
| `npx expo export --platform android` | Bundle Android gerado. |
| `npx expo export --platform web` (demo) | Bundle web gerado. |
| Navegação real no navegador (demo) | Login, Home, Menu, Desempenho, Tarefas, Tempo de estudo, Total, Porcentagem, Matérias, Detalhe de matéria, Conta, Meta semanal, Agenda, Cadastro, Esqueci a senha e formulário de tarefa renderizados sem erros de console. |

Observações de integração validadas contra `eranitor-api`:
- Rotas de `endpoints.ts` conferem com os controllers.
- `RegisterDTO` exige senha com 8+ caracteres, maiúscula, minúscula, número e especial; o formulário espelha isso.
- `TempoEstudoRegistroDTO` usa `{ tipo, minutos, materiaId }`.
- `DesempenhoDTO` usa `horasConcluidas`/`horasMeta` inteiros; por isso o sync de estudo arredonda horas.
- `MetaController` recebe horas via query (`?horas=`) e meta por matéria via `DesempenhoDTO`.
- `AgendaCreateDTO` usa `{ data, titulo, tipo }`.

---

## 10. Convenções de código

### 10.1 TypeScript

- `strict: true`, `noUncheckedIndexedAccess: true` se possível.
- Sem `any`; usar `unknown` + narrowing.
- Tipos de DTO em `src/api/types.ts`; tipos de view model na feature.
- Enums de domínio como union types (`'EXERCICIO' | 'VIDEO' | 'APOSTILA'`).
- Funções puras de negócio com testes.

### 10.2 Componentes

- Function components, export nomeado.
- Props explícitas, sem `React.FC`.
- Um componente por arquivo; variantes via props, não duplicação.
- `StyleSheet.create` com tokens; sem estilo inline mágico.
- `testID` estável para E2E (`tela-acao-elemento`).

### 10.3 Nomenclatura

| Item | Padrão |
|---|---|
| Componente | `PascalCase` |
| Hook | `useCamelCase` |
| Arquivo de componente | `PascalCase.tsx` |
| Arquivo de hook/lib | `camelCase.ts` |
| Rota | `kebab-case.tsx` |
| Query key | `camelCase` |
| Evento | `onAction` |

### 10.4 Textos

- Tudo em `src/i18n/pt-BR.ts` (mesmo com um idioma).
- Sem string solta em JSX.
- Mensagens de erro: o que aconteceu + o que fazer.
- Evitar jargão técnico (“erro 500” → “Não foi possível salvar. Tente de novo.”).

### 10.5 Git

- Commits convencionais: `feat:`, `fix:`, `chore:`, `test:`, `docs:`, `refactor:`.
- Uma task = um branch/PR pequeno.
- Não commitar `node_modules`, `.expo`, `dist`, `.env`.
- Rodar typecheck/lint/test antes de abrir PR.

### 10.6 Qualidade

- Cobertura mínima: 80% em `src/lib` e hooks de feature; 100% nas fórmulas de prioridade/distribuição.
- Nenhum `console.log` em produção (usar logger).
- Nenhum segredo no bundle.
- Revisar bundle size a cada wave.

---

## 11. Definição de pronto

Uma task só está pronta quando:

- [ ] Implementa a RN correspondente e referencia o ID no PR.
- [ ] Tem loading, vazio, erro e sucesso.
- [ ] Funciona em API 36 (emulador) e em 360×800 dp.
- [ ] Passa `typecheck`, `lint`, `test`.
- [ ] Tem teste unitário da lógica e/ou teste de componente.
- [ ] Tem `testID` para E2E quando fluxo crítico.
- [ ] Não usa endpoint/campo inventado.
- [ ] Não hardcodeia cor/espaçamento/fonte.
- [ ] Atualiza `backlog.md` (status) e docs afetados.
- [ ] Screenshot anexado no handoff (quando tela).

---

## 12. O que não fazer

1. **Não** criar endpoints ou campos que a API não tem.
2. **Não** modificar `../eranitor-api` sem autorização.
3. **Não** usar dados mock em produção.
4. **Não** reordenar a lista priorizada.
5. **Não** chamar progresso de “desempenho” ou vice-versa.
6. **Não** exibir a nota bruta como informação principal.
7. **Não** oferecer edição/exclusão de tempo de estudo.
8. **Não** oferecer vínculo tarefa↔tópico.
9. **Não** prometer push em tempo real.
10. **Não** persistir token em AsyncStorage.
11. **Não** usar `new Date('YYYY-MM-DD')`.
12. **Não** usar `Dimensions.get` estático para responsividade.
13. **Não** desabilitar font scaling.
14. **Não** adicionar dependência pesada sem ADR.
15. **Não** criar área admin, avatar, exclusão de conta ou recuperação de senha.
16. **Não** esconder erro atrás de tela vazia.
17. **Não** usar `map` para listas longas; usar `FlatList`.
18. **Não** fazer refresh recursivo/infinito.
19. **Não** logar PII/token.
20. **Não** “consertar” quirks do backend no cliente sem registrar a decisão.

---

## 13. Glossário

| Termo | Significado |
|---|---|
| **Priorizada** | Lista de tarefas pendentes ordenada pelo score do servidor. |
| **Progresso** | Percentual de tarefas concluídas (não horas). |
| **Desempenho** | Horas concluídas vs. meta mensal por matéria. |
| **Meta semanal** | Horas por semana definidas pelo usuário; não há leitura via API. |
| **Distribuição** | Sugestão de horas semanais por matéria, proporcional à dificuldade. |
| **Atraso** | Dias desde o vencimento (0 se não atrasada). |
| **Urgência** | Faixa de proximidade do vencimento (0/1/2/3). |
| **Ownership** | Regra que exige que o recurso pertença ao usuário do token. |
| **Access token** | JWT de 2 h usado no header Authorization. |
| **Refresh token** | JWT de 30 dias usado só em `/auth/refresh`. |
| **Edge-to-edge** | Conteúdo desenhado atrás das barras do sistema, com insets. |
| **Pixel-perfect** | Fidelidade ao design de referência dentro da tolerância definida. |
| **Wave** | Bloco de trabalho com gate de saída no `backlog.md`. |
| **Hot file** | Arquivo compartilhado que não pode ser editado em paralelo. |

---

## 14. Referências

- API: `../eranitor-api/src/main/java/com/eranitor/tcc`
- Contrato OpenAPI (quando a API estiver rodando): `http://localhost:8080/v3/api-docs`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Backlog: `./backlog.md`
- Telas: `docs/design/` (a serem entregues pelo usuário)

> **Dúvida de negócio?** Consulte o código da API antes de perguntar. **Dúvida de design?** Consulte o arquivo de telas. **Dúvida de processo?** Consulte o `backlog.md`.
