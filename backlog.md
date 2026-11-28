# BACKLOG.md — ERANITOR Mobile

> **Plano de execução do app React Native/Expo, dividido em waves e tasks para subagents.**
> Regras de negócio e contrato: leia `agents.md` antes de qualquer task.
> API: `../eranitor-api` — **não modificar** sem autorização.

**Versão:** 1.0 · **Atualizado em:** 2026-11-28
**Alvo:** Android 16 (API 36), responsivo, pixel-perfect
**Baseline visual:** 360×800 dp (confirmar na Wave 0)
**Estimativa sequencial:** ~60–75 dev-days · **Com 2–3 subagents:** ~5–7 semanas de calendário

---

## 0. Pendência bloqueante

> ⛔ **O arquivo com todas as telas ainda não foi entregue.**
> Ele deve ser colocado em `docs/design/screens/` (imagens, PDF, Figma export ou markdown).
>
> **Nenhum agente deve inventar tela, fluxo, componente ou medida.** A Wave 0 transforma o arquivo em especificação executável e o usuário aprova antes da Wave 1.

### 0.1 O que o arquivo de telas precisa conter (checklist)

- [ ] Lista de telas com nome/ID e rota.
- [ ] Estados por tela: loading, vazio, erro, sucesso, desabilitado, offline.
- [ ] Medidas: espaçamentos, tamanhos, raios, sombras, alturas.
- [ ] Tipografia: família, pesos, tamanhos, line-height, letter-spacing.
- [ ] Cores (hex) e tokens semânticos.
- [ ] Assets: ícones, ilustrações, logos, imagens (SVG/PNG em 1x/2x/3x).
- [ ] Navegação: de onde vem, para onde vai, gestos, modais.
- [ ] Comportamento responsivo: tablet, landscape, foldable.
- [ ] Microinterações: transições, haptics, estados de toque.
- [ ] Textos finais em pt-BR (ou indicação de que serão definidos).

Se o arquivo for só imagem, a Wave 0 gera `docs/design/spec.md` e o usuário valida.

---

## 1. Como executar

### 1.1 Modelo de trabalho

```
Orquestrador (agente principal)
  ├── lê agents.md + backlog.md + docs/design
  ├── despacha 1 subagent por task
  ├── revisa handoff
  ├── roda gates de wave
  └── atualiza status board

Subagent (general)      → implementa, testa, entrega diff + evidências
Subagent (explore)      → pesquisa read-only, mapeia arquivos, produz spec
```

**Regras de ouro:**
1. Uma task = um subagent = um escopo de escrita.
2. Task sem critério de aceite verificável não é despachada.
3. Subagent não inventa requisito; se faltar informação, devolve pergunta no handoff.
4. Arquivos “hot” são editados por **um** subagent por wave (ou pelo orquestrador).
5. Nenhuma task começa antes das dependências estarem verdes.
6. Gate de wave é obrigatório; não acumular dívida para a próxima wave.

### 1.2 Waves e gates

- **Wave:** bloco temático com objetivo e gate.
- **Gate:** checklist objetivo (typecheck, lint, testes, screenshots, revisão).
- **Task:** unidade despachável, com escopo, entregáveis, aceite e verificação.

### 1.3 Paralelismo e conflitos

- Antes da Wave 1 não há git; tasks de escrita são sequenciais.
- Na Wave 1, inicializar git e definir `main` protegida.
- A partir da Wave 2, usar **git worktree por task** quando houver paralelismo:
  ```bash
  git worktree add ../eranitor-react-w2-t3 -b feat/w2-t3-forms
  ```
- **Hot files** (não paralelizar):
  - `package.json`, `app.json`, `tsconfig.json`, `babel.config.js`, `metro.config.js`
  - `app/_layout.tsx`, `app/(app)/_layout.tsx`
  - `src/theme/tokens.ts`, `src/theme/theme.ts`
  - `src/api/queryKeys.ts`, `src/api/client.ts`, `src/api/types.ts`
  - `src/i18n/pt-BR.ts`
  - `src/stores/session.ts`
- Tasks que compartilham hot file são serializadas ou o orquestrador faz o merge manual.

### 1.4 Template de despacho (copiar no subagent)

```md
## Contexto
- Leia: agents.md §<seções>, docs/design/spec.md §<tela>, docs/api/contract.md §<recurso>.
- Repo: /home/nvoid/Projects/Eranitor/eranitor-react
- Não modifique ../eranitor-api.

## Objetivo
<uma frase>

## Escopo de escrita (permitido)
- <diretório/arquivo>

## Fora de escopo (proibido)
- <hot files, outras features, backend>

## Entregáveis
- <arquivos>
- <testes>
- <screenshot/print>

## Aceite
- [ ] <critério verificável>
- [ ] <critério verificável>

## Verificação
- pnpm typecheck
- pnpm lint
- pnpm test -- <padrão>

## Handoff
Responda com: resumo, arquivos alterados, comandos rodados + resultado,
screenshots, dúvidas, riscos.
```

### 1.5 Template de handoff (subagent → orquestrador)

```md
### Resultado
<o que foi feito, em 3–5 linhas>

### Arquivos
- `path` — <o que mudou>

### Verificação
- `pnpm typecheck` — ok
- `pnpm lint` — ok
- `pnpm test -- ...` — 12 passed

### Evidências
- screenshot: <caminho>
- vídeo/print: <caminho>

### Dúvidas / riscos
- <...>

### Próximo passo sugerido
- <...>
```

### 1.6 Definition of Ready (task)

- [ ] Dependências concluídas.
- [ ] Seção do `agents.md` identificada.
- [ ] Tela/estado no `docs/design/spec.md` (quando UI).
- [ ] Escopo de escrita delimitado.
- [ ] Critério de aceite verificável.
- [ ] Comando de verificação definido.

### 1.7 Definition of Done (task)

- [ ] Aceite atendido.
- [ ] `pnpm typecheck` e `pnpm lint` verdes.
- [ ] Testes relevantes verdes.
- [ ] Estados de loading/vazio/erro/sucesso.
- [ ] Sem endpoint/campo inventado.
- [ ] Sem cor/espaçamento/fonte hardcoded.
- [ ] `testID` em fluxo crítico.
- [ ] Screenshot anexado (UI).
- [ ] Status atualizado no §7.

### 1.8 Convenções de git

- Branch: `feat/w<wave>-t<task>-<slug>`, `fix/...`, `chore/...`.
- Commit: Conventional Commits em pt-BR ou inglês, consistente.
- PR pequeno, 1 task, com checklist do §1.7.
- Nunca commitar `.env`, `node_modules`, `.expo`, builds.

### 1.9 Legenda de status

| Símbolo | Significado |
|---|---|
| `[ ]` | não iniciado |
| `[~]` | em andamento |
| `[!]` | bloqueado |
| `[x]` | concluído |
| `[–]` | fora de escopo / não faremos |

---

## 2. Visão geral das waves

| Wave | Objetivo | Esforço | Depende de | Paralelismo | Gate |
|---|---|---|---|---|---|
| 0 | Intake das telas, tokens, contrato e ADRs | 2–3 d | arquivo de telas | 4–6 explore/general | spec aprovada |
| 1 | Fundação técnica e CI | 2–3 d | W0 | 3–4 | app roda no Android 16 |
| 2 | Design system e primitivas | 5–7 d | W1 | 4–6 | Storybook + snapshots |
| 3 | Núcleo de dados, tipos e sessão | 4–5 d | W1 | 3–4 | refresh + mocks testados |
| 4 | Autenticação | 3–4 d | W2, W3 | 2–3 | login/registro/logout E2E |
| 5 | Shell e dashboard | 4–5 d | W2, W3 | 3–4 | resposta do dia < 2 s |
| 6 | Matérias e tópicos | 5–6 d | W5 | 3–4 | CRUD + delete seguro |
| 7 | Tarefas e priorização | 6–8 d | W6 | 3–4 | ordem do servidor + rollback |
| 8 | Agenda | 4–5 d | W5 | 2–3 | CRUD + calendário pt-BR |
| 9 | Tempo, desempenho e metas | 5–6 d | W6 | 3–4 | distribuição exata |
| 10 | Progresso e relatórios | 5–6 d | W7, W9 | 3–4 | rótulos corretos |
| 11 | Perfil, settings e notificações | 3–4 d | W5 | 2–3 | troca de e-mail desloga |
| 12 | Pixel-perfect, responsivo, Android 16 | 5–7 d | W4–W11 | 4–6 | diff visual aprovado |
| 13 | QA, performance, acessibilidade, release | 6–8 d | W12 | 3–5 | RC assinado |

**Caminho crítico:** W0 → W1 → W2/W3 → W4 → W5 → W6 → W7 → W9 → W10 → W12 → W13.
**Paralelizáveis:** W8 (agenda) com W6/W7; W11 com W9/W10; tasks de teste com tasks de UI quando não compartilham arquivos.

---

## 3. Waves detalhadas

### Wave 0 — Intake das telas, contrato e decisões

**Objetivo:** transformar o arquivo de telas em especificação executável, congelar o contrato da API e registrar decisões. Nada de código de produto nesta wave.

**Inputs:** `docs/design/screens/*`, `agents.md`, `../eranitor-api`.

**Hot files:** `docs/**` (cada task escreve em arquivo próprio).

#### W0-T1 — Inventário de telas
- **Agente:** explore · **Modo:** foreground
- **Depende de:** arquivo de telas
- **Escopo:** `docs/design/screen-inventory.md`
- **Entregáveis:** tabela com ID, nome, rota proposta, objetivo, estados, ações, componentes, assets, chamadas de API, notas de responsividade.
- **Aceite:** toda tela do arquivo aparece; nenhuma tela inventada; cada tela tem pelo menos 1 endpoint ou justificativa de tela local.
- **Verificação:** revisão do usuário.

#### W0-T2 — Extração de tokens
- **Agente:** general · **Modo:** foreground
- **Depende de:** W0-T1
- **Escopo:** `docs/design/tokens.md`
- **Entregáveis:** cores (hex + semântica), tipografia (família/peso/tamanho/line-height/letter-spacing), spacing scale, radii, sombras, bordas, opacidades, ícones, assets.
- **Aceite:** todo valor do design tem token; nenhum “aproximado”; lista de assets com nomes.
- **Verificação:** conferência visual com o arquivo.

#### W0-T3 — Matriz de dispositivos e baseline pixel-perfect
- **Agente:** general · **Modo:** background
- **Depende de:** W0-T2
- **Escopo:** `docs/design/device-matrix.md`
- **Entregáveis:** baseline 360×800 dp; devices de validação (Pixel API 36, tablet 800×1280, landscape, foldable); breakpoints; font scales 1.0/1.3/2.0; tolerâncias (±2 dp; cores/tipografia exatas); checklist Android 16.
- **Aceite:** critério objetivo de “pixel-perfect” acordado; matriz cobre compact/medium/expanded.
- **Verificação:** revisão do usuário.

#### W0-T4 — Snapshot e verificação do contrato da API
- **Agente:** explore · **Modo:** background
- **Depende de:** API rodando (ou código)
- **Escopo:** `docs/api/contract.md`, `docs/api/openapi.json` (se disponível)
- **Entregáveis:** catálogo real de endpoints, payloads, status, quirks Q1–Q15, mapa de erros; comandos `curl` de exemplo; confirmação dos gaps.
- **Aceite:** todo endpoint do `agents.md` §6.2 conferido no código; nenhuma divergência silenciosa.
- **Verificação:** `curl`/Swagger + leitura do código.

#### W0-T5 — ADRs iniciais
- **Agente:** general · **Modo:** background
- **Depende de:** W0-T1, W0-T4
- **Escopo:** `docs/adr/0001-stack.md`, `0002-routing.md`, `0003-state.md`, `0004-charts.md`, `0005-notifications.md`, `0006-styling.md`
- **Entregáveis:** contexto, decisão, alternativas, consequências.
- **Aceite:** decisões do `agents.md` §9.1 registradas; nenhuma dependência pesada sem justificativa.
- **Verificação:** revisão do orquestrador.

#### W0-T6 — Preparação do backend local
- **Agente:** general · **Modo:** background
- **Depende de:** —
- **Escopo:** `docs/api/backend-setup.md`, `scripts/seed.sh` (opcional)
- **Entregáveis:** como criar `application.properties` (datasource, `api.security.token.secret`), subir PostgreSQL, rodar a API, criar usuário/matérias/tarefas de teste; aviso de que o arquivo é gitignored.
- **Aceite:** um dev consegue subir a API do zero seguindo o doc; login retorna token.
- **Verificação:** execução real do passo a passo.

#### W0-T7 — Mapa tela → endpoint → RN
- **Agente:** general · **Modo:** foreground
- **Depende de:** W0-T1, W0-T4
- **Escopo:** `docs/design/screen-api-map.md`
- **Entregáveis:** para cada tela: queries, mutations, invalidações, estados, RNs aplicáveis, gaps/workarounds.
- **Aceite:** nenhuma tela sem contrato; todo gap tem workaround ou decisão de “não faremos”.
- **Verificação:** revisão do usuário.

**Gate W0:**
- [ ] `screen-inventory.md` aprovado pelo usuário.
- [ ] `tokens.md` e `device-matrix.md` aprovados.
- [ ] `contract.md` confere com o código.
- [ ] `screen-api-map.md` sem tela órfã.
- [ ] ADRs registradas.
- [ ] Backend sobe localmente.

---

### Wave 1 — Fundação técnica

**Objetivo:** repositório pronto para receber features, rodando no Android 16, com CI e testes.

#### W1-T0 — Inicializar git e higiene
- **Agente:** general · **Modo:** foreground
- **Depende de:** W0
- **Escopo:** `.gitignore`, `.gitattributes`, `README.md` (novo, curto), `LICENSE` (se aplicável)
- **Entregáveis:** `git init`, branch `main`, primeiro commit; ignorar `node_modules`, `.expo`, `dist`, `.env`, builds.
- **Aceite:** `git status` limpo após instalar; nenhum segredo versionado.
- **Verificação:** `git log --oneline`.

#### W1-T1 — Scaffold Expo + TypeScript
- **Agente:** general · **Modo:** foreground
- **Depende de:** W1-T0
- **Escopo:** `package.json`, `app.json`, `tsconfig.json`, `babel.config.js`, `metro.config.js`, `app/_layout.tsx`, `app/index.tsx`
- **Entregáveis:** Expo SDK estável (suporta API 36), New Architecture, TS strict, alias `@/*`, script `typecheck`.
- **Aceite:** `pnpm start` abre no emulador API 36; tela “ERANITOR” renderiza.
- **Verificação:** `pnpm typecheck` + execução no emulador.

#### W1-T2 — Tooling de qualidade
- **Agente:** general · **Modo:** background
- **Depende de:** W1-T1
- **Escopo:** `.eslintrc.*`, `.prettierrc`, `.editorconfig`, `lint-staged`, `husky`, `commitlint`
- **Entregáveis:** `pnpm lint`, `pnpm format`, hooks de pre-commit.
- **Aceite:** lint falha em código ruim e passa no scaffold; commit inválido é bloqueado.
- **Verificação:** `pnpm lint`.

#### W1-T3 — CI
- **Agente:** general · **Modo:** background
- **Depende de:** W1-T2
- **Escopo:** `.github/workflows/ci.yml`
- **Entregáveis:** typecheck, lint, test, `expo-doctor` em PR.
- **Aceite:** pipeline verde no primeiro PR; cache de dependências.
- **Verificação:** execução no GitHub Actions (ou `act`).

#### W1-T4 — Estrutura de pastas e fronteiras
- **Agente:** general · **Modo:** foreground
- **Depende de:** W1-T1
- **Escopo:** `src/**` (pastas vazias com `index.ts`), `docs/architecture.md`
- **Entregáveis:** árvore do `agents.md` §9.2; regra de imports (tela → feature → api); lint de import order.
- **Aceite:** nenhum import cruzando feature sem passar por `src/api`/`src/lib`.
- **Verificação:** `pnpm lint` + revisão.

#### W1-T5 — Harness de testes
- **Agente:** general · **Modo:** background
- **Depende de:** W1-T1
- **Escopo:** `jest.config.js`, `jest.setup.ts`, `src/test/**`
- **Entregáveis:** Jest + RNTL + mocks de `expo-secure-store`, `expo-notifications`, `react-native-reanimated`; teste smoke.
- **Aceite:** `pnpm test` roda; cobertura configurada; nenhum teste dependente de rede.
- **Verificação:** `pnpm test -- --coverage`.

#### W1-T6 — Conectividade com a API em dev
- **Agente:** general · **Modo:** foreground
- **Depende de:** W1-T1, W0-T6
- **Escopo:** `src/config/env.ts`, `app.json` (cleartext dev), `scripts/check-api.sh`
- **Entregáveis:** `EXPO_PUBLIC_API_URL`, instruções emulador/device/`adb reverse`, script que faz `GET /auth/validate` ou login de teste.
- **Aceite:** app faz uma chamada real e mostra status; funciona em API 36.
- **Verificação:** script + print.

**Gate W1:**
- [ ] `pnpm typecheck`, `lint`, `test` verdes.
- [ ] CI verde.
- [ ] App roda no emulador API 36.
- [ ] Chamada real à API funciona.
- [ ] Estrutura de pastas e aliases funcionando.

---

### Wave 2 — Design system e primitivas

**Objetivo:** construir a base visual pixel-perfect antes das telas. Nenhuma tela de feature nesta wave.

**Hot files:** `src/theme/tokens.ts`, `src/theme/theme.ts`, `src/i18n/pt-BR.ts`.

#### W2-T1 — Tokens e ThemeProvider
- **Agente:** general · **Modo:** foreground
- **Depende de:** W0-T2, W1-T4
- **Escopo:** `src/theme/tokens.ts`, `src/theme/theme.ts`, `src/theme/ThemeProvider.tsx`
- **Entregáveis:** cores, spacing, radii, sombras, bordas, opacidades, breakpoints; `useTheme()`; tipagem dos tokens.
- **Aceite:** nenhum valor visual fora dos tokens; tema claro (e escuro se o design tiver).
- **Verificação:** `pnpm typecheck` + Storybook de tokens.

#### W2-T2 — Tipografia e fontes
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T1
- **Escopo:** `src/theme/typography.ts`, `assets/fonts/**`, `app/_layout.tsx` (carregamento)
- **Entregáveis:** escala tipográfica, `Text` com variantes, carregamento de fontes, fallback.
- **Aceite:** fontes corretas no Android; line-height e letter-spacing do design; sem FOUT visível.
- **Verificação:** screenshot comparativo.

#### W2-T3 — Primitivas de layout
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T1
- **Escopo:** `src/components/layout/**`
- **Entregáveis:** `Screen`, `Box`, `Stack`, `Row`, `Divider`, `Spacer`, `SafeAreaScreen`, `ScrollScreen`.
- **Aceite:** props tipadas; `gap`/`padding` via tokens; funciona com insets.
- **Verificação:** stories + testes de render.

#### W2-T4 — Controles de formulário
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T1, W2-T2
- **Escopo:** `src/components/forms/**`
- **Entregáveis:** `Input`, `TextArea`, `Select`, `Checkbox`, `Switch`, `SegmentedControl`, `Stepper`, `FormField`, `PasswordInput`, `DatePickerTrigger`.
- **Aceite:** estados default/focus/error/disabled; labels e erros acessíveis; teclado correto.
- **Verificação:** stories + RNTL.

#### W2-T5 — Feedback e overlays
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T1
- **Escopo:** `src/components/feedback/**`
- **Entregáveis:** `Skeleton`, `EmptyState`, `ErrorState`, `OfflineBanner`, `Toast`, `Snackbar`, `BottomSheet`, `Modal`, `ConfirmDialog`, `ProgressBar`, `ProgressRing`, `Badge`, `Chip`, `Card`.
- **Aceite:** todos com variantes e acessibilidade; animações com reduced motion.
- **Verificação:** stories + testes.

#### W2-T6 — Ícones e assets
- **Agente:** general · **Modo:** background
- **Depende de:** W0-T2
- **Escopo:** `src/components/icons/**`, `assets/icons/**`
- **Entregáveis:** componentes SVG tipados, mapa nome→ícone, tamanhos tokenizados.
- **Aceite:** ícones fiéis ao design; sem PNG esticado; `accessibilityLabel` obrigatório.
- **Verificação:** catálogo visual.

#### W2-T7 — Catálogo visual (Storybook)
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T3..T6
- **Escopo:** `.storybook/**`, `src/components/**/*.stories.tsx`
- **Entregáveis:** Storybook React Native rodando; stories de todos os componentes; addon de a11y.
- **Aceite:** todos os componentes têm story com todos os estados.
- **Verificação:** `pnpm storybook` + print.

#### W2-T8 — Base de acessibilidade
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T3..T5
- **Escopo:** `src/components/a11y/**`, `docs/a11y.md`
- **Entregáveis:** helpers de label/role/state; checklist; testes de contraste.
- **Aceite:** componentes base passam no checklist; alvos ≥48 dp.
- **Verificação:** RNTL + revisão manual com TalkBack.

**Gate W2:**
- [ ] Todos os componentes do design existem ou têm justificativa.
- [ ] Storybook cobre estados default/loading/error/disabled.
- [ ] Nenhum hardcode de cor/espaçamento/fonte.
- [ ] TalkBack navega pelos componentes base.
- [ ] Snapshots visuais aprovados.

---

### Wave 3 — Núcleo de dados, tipos e sessão

**Objetivo:** toda a comunicação com a API tipada, mockada e testada antes das telas.

**Hot files:** `src/api/types.ts`, `src/api/client.ts`, `src/api/queryKeys.ts`, `src/stores/session.ts`.

#### W3-T1 — Tipos e schemas
- **Agente:** general · **Modo:** foreground
- **Depende de:** W0-T4, W1-T4
- **Escopo:** `src/api/types.ts`, `src/api/schemas.ts`
- **Entregáveis:** DTOs do `agents.md` §6.3; Zod para respostas críticas e formulários; type guards.
- **Aceite:** tipos conferem com o JSON real; nenhum `any`.
- **Verificação:** `pnpm typecheck` + testes de parse com fixtures.

#### W3-T2 — HTTP client e interceptors
- **Agente:** general · **Modo:** foreground
- **Depende de:** W3-T1
- **Escopo:** `src/api/client.ts`, `src/api/errors.ts`
- **Entregáveis:** axios instance, base URL, timeout 15 s, `Authorization`, normalização de erro, refresh single-flight, retry de 503, não refresh em 401 de login/refresh.
- **Aceite:** testes com MSW cobrindo 200/400/401/403/500/503; nenhum loop de refresh; token nunca logado.
- **Verificação:** `pnpm test src/api`.

#### W3-T3 — Sessão e SecureStore
- **Agente:** general · **Modo:** foreground
- **Depende de:** W3-T2
- **Escopo:** `src/stores/session.ts`, `src/lib/storage.ts`
- **Entregáveis:** hydrate, signIn, signOut, setTokens, estado `bootstrapping|authenticated|unauthenticated`; limpeza de cache.
- **Aceite:** reiniciar o app mantém sessão; logout limpa tudo; token só no SecureStore.
- **Verificação:** teste unitário + teste manual no device.

#### W3-T4 — QueryClient e keys
- **Agente:** general · **Modo:** background
- **Depende de:** W3-T2
- **Escopo:** `src/api/queryClient.ts`, `src/api/queryKeys.ts`
- **Entregáveis:** defaults (staleTime, retry, refetchOnReconnect), key factory, mapa de invalidação.
- **Aceite:** nenhuma key string solta; invalidações documentadas.
- **Verificação:** teste de keys + revisão.

#### W3-T5 — Mocks MSW
- **Agente:** general · **Modo:** background
- **Depende de:** W3-T1
- **Escopo:** `src/test/msw/**`, `src/test/fixtures/**`
- **Entregáveis:** handlers para todos os endpoints; fixtures realistas (usuário, matérias, tarefas, agenda, tempo, desempenho, relatório); cenários de erro.
- **Aceite:** testes rodam sem rede; fixtures cobrem estados vazios e cheios.
- **Verificação:** `pnpm test`.

#### W3-T6 — Mappers e utilitários
- **Agente:** general · **Modo:** background
- **Depende de:** W3-T1
- **Escopo:** `src/lib/dates.ts`, `src/lib/numbers.ts`, `src/features/*/mappers.ts`
- **Entregáveis:** `parseLocalDate`, `toApiDate`, `daysUntil`, `formatDate`, `formatMinutes`, `formatHours`, mappers DTO→VM.
- **Aceite:** testes de virada de mês/ano, fuso, ano bissexto, 0 min, 60+ min.
- **Verificação:** `pnpm test src/lib`.

#### W3-T7 — Funções puras de negócio
- **Agente:** general · **Modo:** foreground
- **Depende de:** W3-T6
- **Escopo:** `src/lib/priority.ts`, `src/lib/distribution.ts`, `src/lib/progress.ts`
- **Entregáveis:** cálculo de prioridade para explicação; distribuição por maior resto; agregações de progresso/tempo; labels de sinais.
- **Aceite:** 100% de cobertura; exemplos do `agents.md` §5.6 e §5.10 passam; empates e arredondamentos corretos.
- **Verificação:** `pnpm test src/lib -- --coverage`.

#### W3-T8 — Erros e feedback global
- **Agente:** general · **Modo:** background
- **Depende de:** W3-T2, W2-T5
- **Escopo:** `src/api/errorMessages.ts`, `src/components/feedback/ToastProvider.tsx`
- **Entregáveis:** mapa status→mensagem pt-BR; `useApiError`; toast global; tratamento de `errors[]`.
- **Aceite:** nenhuma mensagem técnica crua; 503 com retry; 403 sem refresh.
- **Verificação:** testes de normalização.

**Gate W3:**
- [ ] Todos os endpoints tipados e mockados.
- [ ] Refresh single-flight testado (sucesso, falha, concorrência).
- [ ] Sessão persiste e limpa corretamente.
- [ ] Funções puras com cobertura alta.
- [ ] Nenhum token em log/AsyncStorage.

---

### Wave 4 — Autenticação

**Objetivo:** entrada e saída do app funcionando com as telas pixel-perfect.

**Depende de:** W2 (design system), W3 (sessão/API).

#### W4-T1 — Bootstrap e gate de sessão
- **Agente:** general · **Modo:** foreground
- **Depende de:** W3-T3
- **Escopo:** `app/_layout.tsx`, `app/(auth)/_layout.tsx`, `app/(app)/_layout.tsx`, `src/features/auth/useBootstrap.ts`
- **Entregáveis:** splash, hydrate, redirecionamento auth/app, revalidação com `/usuarios/me`.
- **Aceite:** cold start decide em <1,5 s; sem flash de tela errada; 503 mostra retry.
- **Verificação:** teste manual + E2E.

#### W4-T2 — Tela de login
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T4, W3-T2, W4-T1
- **Escopo:** `app/(auth)/login.tsx`, `src/features/auth/LoginForm.tsx`
- **Entregáveis:** e-mail, senha, mostrar/ocultar, submit, loading, erro 401, link para registro.
- **Aceite:** pixel-perfect; teclado não cobre o botão; autofill funciona; `testID`s.
- **Verificação:** screenshot + RNTL + Maestro.

#### W4-T3 — Tela de registro
- **Agente:** general · **Modo:** background
- **Depende de:** W2-T4, W3-T2
- **Escopo:** `app/(auth)/register.tsx`, `src/features/auth/RegisterForm.tsx`, `src/features/auth/passwordRules.ts`
- **Entregáveis:** campos do RegisterDTO, força de senha em tempo real, confirmação, termos (se design), erros 400/409.
- **Aceite:** regex idêntica ao backend; mensagens por campo; sucesso volta ao login.
- **Verificação:** testes de Zod + E2E.

#### W4-T4 — Estados de erro de auth
- **Agente:** general · **Modo:** background
- **Depende de:** W4-T2, W4-T3
- **Escopo:** `src/features/auth/AuthError.tsx`
- **Entregáveis:** 401 genérico, 409 e-mail, 400 lista de campos, 503 banner, offline.
- **Aceite:** nenhuma mensagem técnica; foco no campo com erro.
- **Verificação:** MSW + RNTL.

#### W4-T5 — Logout e troca de e-mail
- **Agente:** general · **Modo:** background
- **Depende de:** W3-T3
- **Escopo:** `src/features/auth/logout.ts`, `src/features/perfil/ChangeEmailGuard.tsx`
- **Entregáveis:** logout local completo; hook que força logout após troca de e-mail; aviso explicativo.
- **Aceite:** após trocar e-mail, tokens são apagados e login é exigido.
- **Verificação:** teste de integração.

#### W4-T6 — Testes e E2E de auth
- **Agente:** general · **Modo:** background
- **Depende de:** W4-T2..T5
- **Escopo:** `e2e/auth.yaml`, `src/features/auth/__tests__/**`
- **Entregáveis:** fluxos login sucesso/erro, registro sucesso/duplicado, logout, refresh.
- **Aceite:** E2E verde no emulador API 36; nenhum dado real usado.
- **Verificação:** `maestro test e2e/auth.yaml`.

**Gate W4:**
- [ ] Login, registro, logout e refresh funcionam no device.
- [ ] Telas aprovadas contra o design.
- [ ] Nenhum token fora do SecureStore.
- [ ] E2E de auth verde.

---

### Wave 5 — Shell e dashboard

**Objetivo:** entregar a resposta do dia. É a wave que prova o diferencial.

**Depende de:** W2, W3, W4.

#### W5-T1 — Shell de navegação
- **Agente:** general · **Modo:** foreground
- **Depende de:** W4-T1
- **Escopo:** `app/(app)/_layout.tsx`, `src/components/navigation/**`
- **Entregáveis:** tabs (Dashboard, Matérias, Tarefas, Agenda, Perfil), headers, safe area, edge-to-edge, botão voltar.
- **Aceite:** insets corretos em API 36; tabs com labels/ícones do design; back predictive funciona.
- **Verificação:** screenshot + teste manual.

#### W5-T2 — Orquestração de dados do dashboard
- **Agente:** general · **Modo:** foreground
- **Depende de:** W3-T4, W5-T1
- **Escopo:** `src/features/dashboard/useDashboard.ts`
- **Entregáveis:** queries paralelas (`priorizadas`, `progresso`, `notificacaoDia`, `proximas`, `materias`, `agenda`), staleTime, refetch, combinação de estados.
- **Aceite:** carrega em paralelo; falha parcial não derruba a tela; pull-to-refresh.
- **Verificação:** MSW com latência + teste.

#### W5-T3 — Card principal “Estude agora”
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T2, W2-T5
- **Escopo:** `src/features/dashboard/PriorityHeroCard.tsx`
- **Entregáveis:** top 1 da priorizada, matéria, prazo, 2 sinais, CTA concluir/abrir, estado vazio.
- **Aceite:** não reordena; sinais corretos; botão com 48 dp; acessível.
- **Verificação:** screenshot + RNTL.

#### W5-T4 — Próximas tarefas e atrasadas
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T2
- **Escopo:** `src/features/dashboard/NextTasks.tsx`
- **Entregáveis:** top 2–3 seguintes; badge de atraso; navegação para detalhe.
- **Aceite:** ordem do servidor; estado vazio “tudo em dia”.
- **Verificação:** RNTL.

#### W5-T5 — Progresso, mensagem diária e próximos 3 dias
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T2
- **Escopo:** `src/features/dashboard/ProgressSummary.tsx`, `DailyMessage.tsx`, `UpcomingStrip.tsx`
- **Entregáveis:** anel de progresso (“% das tarefas”), mensagem do servidor, lista de próximas.
- **Aceite:** rótulos corretos; 0% sem tarefas; mensagem exata.
- **Verificação:** RNTL + screenshot.

#### W5-T6 — Estados do dashboard
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T3..T5
- **Escopo:** `src/features/dashboard/DashboardStates.tsx`
- **Entregáveis:** skeleton, vazio (sem matérias/tarefas), erro, offline, 503.
- **Aceite:** cada estado tem CTA; dados antigos preservados em erro.
- **Verificação:** MSW + screenshots.

#### W5-T7 — Testes e E2E do dashboard
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T3..T6
- **Escopo:** `e2e/dashboard.yaml`, `src/features/dashboard/__tests__/**`
- **Entregáveis:** abertura, prioridade, conclusão, refresh, estado vazio.
- **Aceite:** E2E verde; tempo de abertura <2 s com cache quente.
- **Verificação:** `maestro test`.

**Gate W5:**
- [ ] Dashboard responde “o que estudar hoje” em uma tela.
- [ ] Ordem do servidor preservada.
- [ ] Sinais explicáveis visíveis.
- [ ] Estados loading/vazio/erro/offline.
- [ ] Edge-to-edge correto em API 36.
- [ ] E2E verde.

---

### Wave 6 — Matérias e tópicos

**Depende de:** W5.

#### W6-T1 — Lista de matérias
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T1
- **Escopo:** `app/(app)/materias/index.tsx`, `src/features/materias/SubjectList.tsx`
- **Entregáveis:** lista, busca, filtro ativas/arquivadas, contagem de tarefas, progresso por matéria, FAB.
- **Aceite:** `FlatList`; estado vazio; ordenação alfabética; sem hardcode.
- **Verificação:** RNTL + screenshot.

#### W6-T2 — Formulário de matéria
- **Agente:** general · **Modo:** background
- **Depende de:** W6-T1
- **Escopo:** `app/(app)/materias/nova.tsx`, `app/(app)/materias/[id]/editar.tsx`, `src/features/materias/SubjectForm.tsx`
- **Entregáveis:** nome, dificuldade 1–5 com labels, ativa (só edição), validação, duplicata.
- **Aceite:** criação não mostra toggle ativa; edição permite desativar; erro 500 de duplicata tratado.
- **Verificação:** testes de Zod + E2E.

#### W6-T3 — Detalhe da matéria
- **Agente:** general · **Modo:** background
- **Depende de:** W6-T1, W7-T1 (pode usar placeholder até W7)
- **Escopo:** `app/(app)/materias/[id]/index.tsx`, `src/features/materias/SubjectDetail.tsx`
- **Entregáveis:** header, progresso, tópicos, tarefas, tempos, ações.
- **Aceite:** dados combinados corretamente; navegação por params + fallback.
- **Verificação:** RNTL + screenshot.

#### W6-T4 — Desativar e excluir com segurança
- **Agente:** general · **Modo:** background
- **Depende de:** W6-T3
- **Escopo:** `src/features/materias/SubjectDangerZone.tsx`, `src/features/materias/deleteGuard.ts`
- **Entregáveis:** checagem de dependências (tarefas, tópicos, tempo, desempenho), confirmação, fallback para desativar.
- **Aceite:** nunca chama DELETE com dependências; texto explica o que acontece.
- **Verificação:** testes unitários do guard.

#### W6-T5 — Tópicos: CRUD e conclusão
- **Agente:** general · **Modo:** background
- **Depende de:** W6-T3
- **Escopo:** `src/features/topicos/**`, `app/(app)/materias/[id]/topicos/**`
- **Entregáveis:** lista, criar, renomear, concluir, reabrir via PUT, excluir.
- **Aceite:** reabrir funciona via PUT `{nome, concluido:false}`; duplicata 400; checkbox acessível.
- **Verificação:** RNTL + E2E.

#### W6-T6 — Testes e E2E de matérias/tópicos
- **Agente:** general · **Modo:** background
- **Depende de:** W6-T2..T5
- **Escopo:** `e2e/materias.yaml`, `src/features/materias/__tests__/**`, `src/features/topicos/__tests__/**`
- **Entregáveis:** CRUD, duplicata, desativar, excluir bloqueado, concluir/reabrir.
- **Aceite:** E2E verde; nenhum teste dependente de ordem.
- **Verificação:** `maestro test`.

**Gate W6:**
- [ ] CRUD de matérias e tópicos completo.
- [ ] Exclusão segura (desativar como principal).
- [ ] Dificuldade e ativa corretos.
- [ ] Tópico reabre via PUT.
- [ ] E2E verde.

---

### Wave 7 — Tarefas e priorização

**Objetivo:** o coração do produto. **Depende de:** W6.

#### W7-T1 — Lista de tarefas com filtros
- **Agente:** general · **Modo:** background
- **Depende de:** W6-T1
- **Escopo:** `app/(app)/tarefas/index.tsx`, `src/features/tarefas/TaskList.tsx`
- **Entregáveis:** todas as tarefas, filtros status/matéria/período, busca, agrupamento por prazo, badge de atraso.
- **Aceite:** `FlatList`; filtros client-side; estado vazio; contadores corretos.
- **Verificação:** RNTL + screenshot.

#### W7-T2 — Tela de priorizadas
- **Agente:** general · **Modo:** foreground
- **Depende de:** W5-T3, W7-T1
- **Escopo:** `app/(app)/tarefas/priorizadas.tsx`, `src/features/tarefas/PriorityList.tsx`
- **Entregáveis:** ranking do servidor, posição, sinais, explicação em bottom sheet, CTA.
- **Aceite:** nenhum sort local; empate mantém ordem; bottom sheet com fórmula em linguagem simples.
- **Verificação:** RNTL + screenshot.

#### W7-T3 — Formulário de tarefa
- **Agente:** general · **Modo:** background
- **Depende de:** W7-T1, W2-T4
- **Escopo:** `app/(app)/tarefas/nova.tsx`, `app/(app)/tarefas/[id]/editar.tsx`, `src/features/tarefas/TaskForm.tsx`
- **Entregáveis:** título, descrição, matéria, data, cor (paleta), validação, duplicata, troca de matéria.
- **Aceite:** sem seletor de tópico; PUT envia objeto completo; data local correta.
- **Verificação:** Zod + E2E.

#### W7-T4 — Concluir/reabrir com optimistic update
- **Agente:** general · **Modo:** background
- **Depende de:** W7-T3
- **Escopo:** `src/features/tarefas/useToggleTask.ts`
- **Entregáveis:** mutation otimista, rollback, invalidação de priorizadas/lista/progresso/dashboard.
- **Aceite:** UI responde <100 ms; erro reverte e mostra toast; sem duplicar chamadas.
- **Verificação:** teste com MSW de falha.

#### W7-T5 — Excluir tarefa
- **Agente:** general · **Modo:** background
- **Depende de:** W7-T3
- **Escopo:** `src/features/tarefas/DeleteTaskDialog.tsx`
- **Entregáveis:** confirmação com título, loading, erro, remoção otimista.
- **Aceite:** destrutivo com confirmação; 204 tratado; refetch.
- **Verificação:** RNTL.

#### W7-T6 — Semântica de prazos e estados
- **Agente:** general · **Modo:** background
- **Depende de:** W7-T1
- **Escopo:** `src/features/tarefas/dueDate.ts`, `src/features/tarefas/TaskBadges.tsx`
- **Entregáveis:** Hoje/Amanhã/Em N dias/Atrasada há N; cores semânticas; sem data.
- **Aceite:** virada de dia sem bug; fuso local; testes de fronteira.
- **Verificação:** testes unitários.

#### W7-T7 — Testes e E2E de tarefas
- **Agente:** general · **Modo:** background
- **Depende de:** W7-T2..T6
- **Escopo:** `e2e/tarefas.yaml`, `src/features/tarefas/__tests__/**`
- **Entregáveis:** criar, editar, concluir, reabrir, excluir, prioridade, duplicata.
- **Aceite:** E2E verde; ordem do servidor verificada.
- **Verificação:** `maestro test`.

**Gate W7:**
- [ ] Ordem priorizada idêntica à API.
- [ ] Explicação de prioridade legível.
- [ ] Optimistic com rollback.
- [ ] Sem vínculo com tópico.
- [ ] CRUD completo + E2E.

---

### Wave 8 — Agenda

**Pode rodar em paralelo com W6/W7** se não compartilhar hot files.

#### W8-T1 — Calendário mensal
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T1
- **Escopo:** `app/(app)/agenda.tsx`, `src/features/agenda/MonthCalendar.tsx`
- **Entregáveis:** mês pt-BR, navegação, marcadores por tipo, seleção de dia, hoje.
- **Aceite:** locale correto; performance; acessível; sem timezone shift.
- **Verificação:** screenshot + RNTL.

#### W8-T2 — Lista/sheet do dia
- **Agente:** general · **Modo:** background
- **Depende de:** W8-T1
- **Escopo:** `src/features/agenda/DayEvents.tsx`
- **Entregáveis:** eventos do dia, vazio, editar/excluir, CTA novo.
- **Aceite:** abre/fecha sem perder estado; navegação por params.
- **Verificação:** RNTL.

#### W8-T3 — Formulário de evento
- **Agente:** general · **Modo:** background
- **Depende de:** W8-T2
- **Escopo:** `app/(app)/agenda/novo.tsx`, `app/(app)/agenda/[id]/editar.tsx`, `src/features/agenda/EventForm.tsx`
- **Entregáveis:** data, título, tipo (enum), cor por tipo, validação.
- **Aceite:** tipo nunca livre; data obrigatória; PUT completo.
- **Verificação:** Zod + E2E.

#### W8-T4 — Integração com dashboard e relatórios
- **Agente:** general · **Modo:** background
- **Depende de:** W8-T3
- **Escopo:** `src/features/agenda/useUpcomingEvents.ts`
- **Entregáveis:** próximos eventos no dashboard; eventos no relatório de período.
- **Aceite:** mesma janela de datas; invalidação ao criar/editar/excluir.
- **Verificação:** teste de integração.

#### W8-T5 — Testes e E2E de agenda
- **Agente:** general · **Modo:** background
- **Depende de:** W8-T3, W8-T4
- **Escopo:** `e2e/agenda.yaml`, `src/features/agenda/__tests__/**`
- **Entregáveis:** criar/editar/excluir, navegação de mês, evento em outro mês.
- **Aceite:** E2E verde; nenhum evento “sumindo” por fuso.
- **Verificação:** `maestro test`.

**Gate W8:**
- [ ] Calendário e CRUD completos.
- [ ] Tipos e cores consistentes.
- [ ] Datas sem deslocamento.
- [ ] Integração com dashboard/relatórios.
- [ ] E2E verde.

---

### Wave 9 — Tempo de estudo, desempenho e metas

**Depende de:** W6 (matérias), W7 (tarefas) para contexto.

#### W9-T1 — Registro rápido de estudo
- **Agente:** general · **Modo:** foreground
- **Depende de:** W6-T1
- **Escopo:** `app/(app)/estudo/registrar.tsx`, `src/features/estudo/QuickLogForm.tsx`
- **Entregáveis:** matéria, tipo (3 opções), minutos com chips, resumo antes de salvar, confirmação.
- **Aceite:** 3 toques; sem data retroativa; aviso de que não há edição/exclusão.
- **Verificação:** RNTL + E2E.

#### W9-T2 — Histórico e totais
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T1
- **Escopo:** `app/(app)/estudo/index.tsx`, `src/features/estudo/StudyHistory.tsx`
- **Entregáveis:** lista por mês, totais por tipo/matéria, gráfico de barras empilhadas.
- **Aceite:** agregação correta; estado vazio; performance.
- **Verificação:** testes de agregação + screenshot.

#### W9-T3 — Tela de desempenho mensal
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T2
- **Escopo:** `app/(app)/desempenho.tsx`, `src/features/desempenho/PerformanceScreen.tsx`
- **Entregáveis:** seletor mês/ano, lista por matéria, horas vs meta, barra, registrar horas.
- **Aceite:** 0% sem meta; acumula no servidor; refetch após registrar.
- **Verificação:** RNTL + screenshot.

#### W9-T4 — Meta semanal e distribuição
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T3, W3-T7
- **Escopo:** `app/(app)/metas/semana.tsx`, `src/features/metas/WeeklyGoal.tsx`
- **Entregáveis:** stepper 2–168, salvar, persistência local, prévia de distribuição, aviso de limitação.
- **Aceite:** distribuição soma exata; usa só ativas; texto honesto sobre não ler do servidor.
- **Verificação:** testes do algoritmo + E2E.

#### W9-T5 — Meta mensal por matéria
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T3
- **Escopo:** `src/features/metas/MonthlyGoalSheet.tsx`
- **Entregáveis:** selecionar matéria, mês/ano, horas >0, salvar, refetch.
- **Aceite:** atualiza meta existente; não zera horas concluídas.
- **Verificação:** teste de integração.

#### W9-T6 — Testes e E2E de estudo/metas
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T1..T5
- **Escopo:** `e2e/estudo.yaml`, `src/features/estudo/__tests__/**`, `src/features/metas/__tests__/**`
- **Entregáveis:** registrar, totais, meta, distribuição, desempenho.
- **Aceite:** E2E verde; somas conferem.
- **Verificação:** `maestro test`.

**Gate W9:**
- [ ] Registro em ≤3 toques.
- [ ] Sem edição/exclusão de tempo.
- [ ] Desempenho horas vs meta correto.
- [ ] Meta semanal 2–168 e distribuição exata.
- [ ] Limitação da meta semanal comunicada.

---

### Wave 10 — Progresso e relatórios

**Depende de:** W7 (tarefas), W9 (tempo/desempenho).

#### W10-T1 — Visão geral de progresso
- **Agente:** general · **Modo:** background
- **Depende de:** W7-T1
- **Escopo:** `app/(app)/progresso.tsx`, `src/features/progresso/ProgressOverview.tsx`
- **Entregáveis:** progresso geral, gráfico por matéria, lista ordenada, atalho para matéria.
- **Aceite:** rótulo “das tarefas”; mapa string→number convertido; 0% sem tarefas.
- **Verificação:** RNTL + screenshot.

#### W10-T2 — Progresso por matéria
- **Agente:** general · **Modo:** background
- **Depende de:** W10-T1
- **Escopo:** `src/features/progresso/SubjectProgress.tsx`
- **Entregáveis:** detalhe com tarefas concluídas/total, horas (se houver), link para matéria.
- **Aceite:** não confundir tarefas com horas; estado sem tarefas.
- **Verificação:** testes.

#### W10-T3 — Relatório de período
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T2, W8-T4
- **Escopo:** `app/(app)/relatorios/periodo.tsx`, `src/features/relatorios/PeriodReport.tsx`
- **Entregáveis:** seletor mês + intervalo de eventos, seções desempenho/tempo/eventos, aviso da limitação.
- **Aceite:** não promete agregação multi-mês; POST com query params; sem body.
- **Verificação:** teste de contrato + screenshot.

#### W10-T4 — Relatório por matéria
- **Agente:** general · **Modo:** background
- **Depende de:** W10-T3
- **Escopo:** `app/(app)/relatorios/materia/[id].tsx`
- **Entregáveis:** mês, desempenho, tempo, totais; sem eventos.
- **Aceite:** usa `mesInicio`/`mesFim`; estado vazio.
- **Verificação:** RNTL.

#### W10-T5 — Relatório de tempo de estudo
- **Agente:** general · **Modo:** background
- **Depende de:** W9-T2
- **Escopo:** `app/(app)/relatorios/tempo.tsx`
- **Entregáveis:** mês/ano, total por tipo/matéria, gráfico.
- **Aceite:** GET correto; somas conferem; estado vazio.
- **Verificação:** testes.

#### W10-T6 — Gráficos e compartilhamento
- **Agente:** general · **Modo:** background
- **Depende de:** W10-T1, W10-T3
- **Escopo:** `src/features/relatorios/charts/**`, `src/features/relatorios/share.ts`
- **Entregáveis:** pizza/barras responsivas, legendas, acessibilidade, compartilhar texto/CSV local.
- **Aceite:** sem export no servidor; gráfico legível em 360 dp; cores dos tokens.
- **Verificação:** screenshot + teste de share.

#### W10-T7 — Testes e E2E de progresso/relatórios
- **Agente:** general · **Modo:** background
- **Depende de:** W10-T3..T6
- **Escopo:** `e2e/relatorios.yaml`, `src/features/progresso/__tests__/**`, `src/features/relatorios/__tests__/**`
- **Entregáveis:** navegação, mês, vazio, totais.
- **Aceite:** E2E verde; nenhum dado fake.
- **Verificação:** `maestro test`.

**Gate W10:**
- [ ] Rótulos progresso vs desempenho corretos.
- [ ] Limitação de período comunicada.
- [ ] Gráficos responsivos e acessíveis.
- [ ] Nenhum endpoint de export inventado.
- [ ] E2E verde.

---

### Wave 11 — Perfil, configurações e notificações

**Pode rodar em paralelo com W9/W10** se não compartilhar hot files.

#### W11-T1 — Perfil: visualizar e editar
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T1
- **Escopo:** `app/(app)/perfil/index.tsx`, `app/(app)/perfil/editar.tsx`, `src/features/perfil/ProfileForm.tsx`
- **Entregáveis:** nome, instituição, série, e-mail somente leitura, role, criadoEm; edição com PUT `?email=`.
- **Aceite:** `/usuarios/me` como fonte; invalida `me`; validação.
- **Verificação:** RNTL + E2E.

#### W11-T2 — Troca de e-mail
- **Agente:** general · **Modo:** background
- **Depende de:** W11-T1, W4-T5
- **Escopo:** `app/(app)/perfil/email.tsx`, `src/features/perfil/ChangeEmailForm.tsx`
- **Entregáveis:** novo e-mail, senha atual, confirmação, aviso de novo login.
- **Aceite:** sucesso → logout forçado; 400 duplicata/senha; 500 tratado.
- **Verificação:** teste de integração.

#### W11-T3 — Troca de senha
- **Agente:** general · **Modo:** background
- **Depende de:** W11-T1
- **Escopo:** `app/(app)/perfil/senha.tsx`, `src/features/perfil/ChangePasswordForm.tsx`
- **Entregáveis:** senha atual, nova, confirmação, força, aviso sobre tokens antigos.
- **Aceite:** nova ≠ atual; confirmação; 500 de senha atual tratado; sucesso limpa campos.
- **Verificação:** Zod + RNTL.

#### W11-T4 — Configurações e sobre
- **Agente:** general · **Modo:** background
- **Depende de:** W11-T1
- **Escopo:** `app/(app)/perfil/configuracoes.tsx`
- **Entregáveis:** notificações on/off, horário do lembrete, tema (se houver), versão, links, logout.
- **Aceite:** preferências persistem localmente; logout limpa tudo.
- **Verificação:** teste manual.

#### W11-T5 — Notificação local diária
- **Agente:** general · **Modo:** background
- **Depende de:** W11-T4, W3-T4
- **Escopo:** `src/features/notificacoes/schedule.ts`, `src/features/notificacoes/useDailyNotification.ts`
- **Entregáveis:** permissão Android 13+, agendamento diário inexato, deep link para dashboard, conteúdo da mensagem diária.
- **Aceite:** permissão negada não quebra o app; notificação abre o app; sem promessa de push.
- **Verificação:** teste no device API 36.

#### W11-T6 — Testes e E2E de perfil/notificações
- **Agente:** general · **Modo:** background
- **Depende de:** W11-T1..T5
- **Escopo:** `e2e/perfil.yaml`, `src/features/perfil/__tests__/**`
- **Entregáveis:** editar perfil, trocar senha, trocar e-mail (logout), toggle de notificação.
- **Aceite:** E2E verde; nenhum token exposto.
- **Verificação:** `maestro test`.

**Gate W11:**
- [ ] Perfil e senha funcionam.
- [ ] Troca de e-mail desloga.
- [ ] Notificação local respeita permissão.
- [ ] Nenhuma feature inexistente (avatar, exclusão de conta).
- [ ] E2E verde.

---

### Wave 12 — Pixel-perfect, responsivo e Android 16

**Objetivo:** fechar a lacuna entre “funciona” e “idêntico ao design”.

#### W12-T1 — Auditoria visual tela a tela
- **Agente:** general · **Modo:** foreground
- **Depende de:** W4–W11
- **Escopo:** `docs/design/visual-audit.md`, ajustes em `src/features/**` e `src/components/**`
- **Entregáveis:** tabela tela → divergências → correção; screenshots antes/depois; overlay 50%.
- **Aceite:** tolerância ±2 dp; cores/tipografia exatas; nenhuma divergência P0/P1 aberta.
- **Verificação:** comparação visual + revisão do usuário.

#### W12-T2 — Responsividade compact/medium/expanded
- **Agente:** general · **Modo:** background
- **Depende de:** W12-T1
- **Escopo:** `src/components/layout/Responsive*.tsx`, telas afetadas
- **Entregáveis:** breakpoints, max-width, 2 colunas em expanded, navegação adequada, sem esticar cards.
- **Aceite:** 360×800, 412×915, 800×1280 e landscape sem quebra.
- **Verificação:** screenshots na matriz.

#### W12-T3 — Font scaling 1.0/1.3/2.0
- **Agente:** general · **Modo:** background
- **Depende de:** W12-T2
- **Escopo:** ajustes de layout/typography
- **Entregáveis:** nenhum texto cortado/sobreposto; botões crescem; listas acomodam.
- **Aceite:** 200% sem perda de função; acessível.
- **Verificação:** screenshots + TalkBack.

#### W12-T4 — Landscape e foldable
- **Agente:** general · **Modo:** background
- **Depende de:** W12-T2
- **Escopo:** ajustes de layout
- **Entregáveis:** rotação sem perda de estado; painel duplo se o design permitir; insets.
- **Aceite:** nenhuma tela quebrada; formulários roláveis.
- **Verificação:** emulador rotacionado + foldable (se disponível).

#### W12-T5 — Edge-to-edge, teclado e predictive back
- **Agente:** general · **Modo:** background
- **Depende de:** W5-T1
- **Escopo:** `app/_layout.tsx`, `app.json`, telas com input
- **Entregáveis:** insets em todas as telas, `softwareKeyboardLayoutMode: "resize"`, inputs visíveis, back gesture.
- **Aceite:** API 36 sem conteúdo atrás das barras; teclado não cobre CTA.
- **Verificação:** teste manual API 36.

#### W12-T6 — Movimento, haptics e reduced motion
- **Agente:** general · **Modo:** background
- **Depende de:** W12-T1
- **Escopo:** `src/lib/motion.ts`, componentes
- **Entregáveis:** transições discretas, haptics em concluir/salvar, respeito a reduced motion.
- **Aceite:** 60 fps; sem animação bloqueante; opção do sistema respeitada.
- **Verificação:** Profiler + teste manual.

#### W12-T7 — Regressão visual automatizada
- **Agente:** general · **Modo:** background
- **Depende de:** W12-T1..T6
- **Escopo:** `e2e/visual/**`, `docs/design/baselines/**`
- **Entregáveis:** Maestro screenshots por tela/estado; baseline versionado; script de diff.
- **Aceite:** diff <= tolerância; baseline atualizado só com aprovação.
- **Verificação:** `maestro test e2e/visual`.

**Gate W12:**
- [ ] Auditoria visual aprovada pelo usuário.
- [ ] 4 tamanhos + landscape + 3 font scales sem quebra.
- [ ] Edge-to-edge/teclado/back corretos em API 36.
- [ ] Baseline visual versionado.
- [ ] Nenhum hardcode visual.

---

### Wave 13 — QA, performance, acessibilidade e release

#### W13-T1 — E2E dos caminhos críticos
- **Agente:** general · **Modo:** foreground
- **Depende de:** W12
- **Escopo:** `e2e/critical/**`
- **Entregáveis:** login → dashboard → concluir tarefa → registrar estudo → ver progresso; criar matéria/tópico/tarefa; agenda; relatório.
- **Aceite:** suíte determinística; dados isolados; roda em API 36.
- **Verificação:** `maestro test e2e/critical`.

#### W13-T2 — Performance
- **Agente:** general · **Modo:** background
- **Depende de:** W13-T1
- **Escopo:** `docs/performance.md`, ajustes
- **Entregáveis:** startup, tempo de dashboard, listas, memória, bundle; correções.
- **Aceite:** cold start <2,5 s; dashboard <2 s quente; 60 fps em listas.
- **Verificação:** Flashlight/Profiler.

#### W13-T3 — Acessibilidade
- **Agente:** general · **Modo:** background
- **Depende de:** W12-T3
- **Escopo:** `docs/a11y-audit.md`, ajustes
- **Entregáveis:** TalkBack, contraste, alvos, labels, foco, reduced motion.
- **Aceite:** fluxos críticos navegáveis sem toque; nenhum bloqueio.
- **Verificação:** auditoria manual + testes.

#### W13-T4 — Segurança e privacidade
- **Agente:** general · **Modo:** background
- **Depende de:** W11
- **Escopo:** `docs/security-review.md`
- **Entregáveis:** revisão de tokens, logs, deep links, permissões, PII, dependências.
- **Aceite:** nenhum token em log/AsyncStorage; deep links validam IDs; permissões mínimas.
- **Verificação:** checklist + `expo-doctor`/audit.

#### W13-T5 — Resiliência offline/erro
- **Agente:** general · **Modo:** background
- **Depende de:** W13-T1
- **Escopo:** `docs/resilience.md`, ajustes
- **Entregáveis:** 503/retry, timeout, offline, erro parcial, refresh falhando.
- **Aceite:** nenhum crash; mensagens claras; dados em cache preservados.
- **Verificação:** MSW + modo avião.

#### W13-T6 — Build e release
- **Agente:** general · **Modo:** foreground
- **Depende de:** W13-T1..T5
- **Escopo:** `eas.json`, `app.json`, `docs/release.md`
- **Entregáveis:** perfis dev/preview/prod, versão, package ID, ícone/splash, build AAB assinado, checklist de loja.
- **Aceite:** build instala em API 36; aponta para API de produção (HTTPS); sem segredo no bundle.
- **Verificação:** `eas build -p android --profile production`.

#### W13-T7 — Documentação e handoff
- **Agente:** general · **Modo:** background
- **Depende de:** W13-T6
- **Escopo:** `README.md`, `docs/runbook.md`, `docs/known-limitations.md`
- **Entregáveis:** como rodar, testar, buildar, limitações conhecidas, decisões, contatos.
- **Aceite:** um dev novo consegue rodar em <30 min; limitações explícitas.
- **Verificação:** revisão do usuário.

**Gate W13:**
- [ ] E2E crítico verde.
- [ ] Performance e acessibilidade aprovadas.
- [ ] Nenhum P0/P1 aberto.
- [ ] Build de release instalável.
- [ ] Documentação completa.
- [ ] Limitações conhecidas registradas.

---

## 4. Track opcional de backend (requer autorização)

> **Não executar por padrão.** O app funciona com workarounds. Esta track só entra se o usuário autorizar mudanças em `../eranitor-api`.

| ID | Mudança | Desbloqueia | Esforço |
|---|---|---|---|
| B1 | `GET /meta/semana/{usuarioId}` | Ler meta semanal real | 0,5 d |
| B2 | `POST /meta/distribuicao/{usuarioId}?horas=` | Distribuição oficial no servidor | 1 d |
| B3 | `topicoId` em `TarefaDTO` + mapper | Vínculo tarefa↔tópico | 1 d |
| B4 | `GET /tarefas/{id}`, `/materias/{id}`, `/topicos/{id}`, `/agenda/{id}` | Deep links robustos | 1–2 d |
| B5 | Paginação/filtros nas listas | Listas grandes | 2–3 d |
| B6 | Campo `data` em `TempoEstudoRegistroDTO` | Registro retroativo | 1 d |
| B7 | Relatórios por intervalo real | Período multi-mês | 2–3 d |
| B8 | Registro de push token + scheduler | Push real | 3–5 d |
| B9 | Cascade/soft delete de matéria | Exclusão segura | 1–2 d |
| B10 | Retornar recurso criado em 201 | Menos refetch | 1 d |

**Critério para entrar:** o workaround atual impede uma tela aprovada no design ou causa perda de dados. Caso contrário, manter fora.

---

## 5. Riscos e mitigações

| Risco | Prob. | Impacto | Mitigação |
|---|---|---|---|
| Arquivo de telas atrasar | alta | alto | Wave 0 bloqueada; não inventar; começar W1 (fundação) em paralelo se autorizado |
| “Pixel-perfect” subjetivo | média | alto | Baseline + tolerância acordados na W0; screenshots com overlay |
| Design sem tablet | média | médio | Adaptação responsiva sem nova identidade; validar com usuário |
| API com quirks 500 | alta | médio | Mapa de erros do `agents.md` §6.4; mensagens amigáveis; testes MSW |
| Sem push real | certa | médio | Notificação local + texto honesto |
| Sem meta semanal legível | certa | médio | Persistência local + aviso |
| Sem vínculo tarefa↔tópico | certa | baixo | Não exibir seletor; documentar |
| Listas grandes sem paginação | média | médio | FlatList + filtros; monitorar performance |
| Android 16 edge-to-edge | alta | alto | SafeArea + checklist W12-T5; testar API 36 desde W1 |
| Refresh 500 | média | alto | Tratar como falha de sessão; não loop |
| Delete de matéria 500 | média | médio | Guard de dependências + desativar |
| CORS no Expo Web | baixa | baixo | Testar em nativo; se web, proxy |
| Subagents conflitarem em hot files | média | médio | Worktree + escopo + serialização |
| Dependência pesada | baixa | médio | ADR obrigatória |

---

## 6. Decisões pendentes com o usuário

- [ ] Arquivo de telas (formato, telas, estados).
- [ ] Baseline visual (360×800 ou o do arquivo).
- [ ] Tema claro/escuro (o design tem dark mode?).
- [ ] Layout tablet/foldable (rail? duas colunas?).
- [ ] Nome do app, package ID (`com.eranitor.app`?), ícone/splash.
- [ ] Horário do lembrete diário e texto.
- [ ] Permitir mudanças no backend? (track §4)
- [ ] URL da API em produção (HTTPS).
- [ ] Analytics/crash reporting (Sentry? nenhum?).
- [ ] Idioma: pt-BR apenas ou i18n desde o início?

---

## 7. Status board

| Wave | Status | Owner | Gate | Observações |
|---|---|---|---|---|
| 0 — Intake | `[!]` | — | `[ ]` | bloqueada pelo arquivo de telas |
| 1 — Fundação | `[ ]` | — | `[ ]` | pode iniciar em paralelo se autorizado |
| 2 — Design system | `[ ]` | — | `[ ]` | |
| 3 — Dados/sessão | `[ ]` | — | `[ ]` | |
| 4 — Auth | `[ ]` | — | `[ ]` | |
| 5 — Dashboard | `[ ]` | — | `[ ]` | |
| 6 — Matérias/tópicos | `[ ]` | — | `[ ]` | |
| 7 — Tarefas/prioridade | `[ ]` | — | `[ ]` | |
| 8 — Agenda | `[ ]` | — | `[ ]` | paralelizável |
| 9 — Estudo/metas | `[ ]` | — | `[ ]` | |
| 10 — Progresso/relatórios | `[ ]` | — | `[ ]` | |
| 11 — Perfil/notificações | `[ ]` | — | `[ ]` | paralelizável |
| 12 — Pixel/responsivo | `[ ]` | — | `[ ]` | |
| 13 — QA/release | `[ ]` | — | `[ ]` | |

**Legenda:** `[ ]` não iniciado · `[~]` em andamento · `[!]` bloqueado · `[x]` concluído · `[–]` fora de escopo.

---

## 8. Runbook do orquestrador

### 8.1 Antes de cada wave

1. Ler o gate da wave anterior e confirmar que está verde.
2. Atualizar o status board.
3. Selecionar tasks paralelizáveis (sem hot file compartilhado).
4. Preparar o “context pack” de cada subagent:
   - seções do `agents.md`;
   - tela/estado do `docs/design/spec.md`;
   - endpoint do `docs/api/contract.md`;
   - arquivos existentes que devem ser lidos;
   - escopo de escrita e proibições.
5. Criar worktree/branch por task (após W1).
6. Despachar subagents (foreground para dependências; background para independentes).

### 8.2 Durante a wave

- Revisar handoff em até 1 task por vez para não acumular.
- Rodar o gate localmente antes de aceitar.
- Se um subagent devolver dúvida de negócio, consultar o código da API; se for design, consultar o arquivo de telas; se for produto, perguntar ao usuário.
- Não deixar subagent “resolver” gap inventando endpoint.
- Atualizar `docs/` quando a decisão mudar.

### 8.3 Depois de cada wave

1. Rodar `pnpm typecheck && pnpm lint && pnpm test`.
2. Rodar E2E da wave.
3. Anexar screenshots.
4. Atualizar status board e `docs/known-limitations.md`.
5. Fazer merge na `main` (ou branch de integração).
6. Celebrar e planejar a próxima wave.

### 8.4 Comandos de referência

```bash
# app
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm start
pnpm android

# API local (outro terminal)
cd ../eranitor-api
./mvnw spring-boot:run

# emulador → host
adb reverse tcp:8080 tcp:8080

# E2E
maestro test e2e/

# build
eas build -p android --profile preview
```

---

## 9. Primeira ação recomendada

1. **Usuário:** enviar o arquivo de telas para `docs/design/screens/`.
2. **Orquestrador:** despachar W0-T1 (explore) para inventariar as telas.
3. **Em paralelo (se autorizado):** W1-T0/T1 (fundação) para não perder tempo, desde que nenhuma decisão visual seja tomada antes da W0.
4. **Não iniciar** W2+ antes do gate da W0.

> O sucesso do projeto é medido por uma coisa: **o usuário abre o app e sabe o que estudar em menos de 5 segundos, com uma explicação que faz sentido.**
