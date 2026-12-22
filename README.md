# Reservas ETEDAF (On Lab)

Sistema de **agendamento de salas, laboratórios e equipamentos escolares** (projetores e caixas de som) desenvolvido de forma independente por membros da comunidade ETEDAF, permitindo que professores reservem espaços e equipamentos com controle de conflitos, e que administradores gerenciem salas, equipamentos, cadastros e permissões de acesso.

---

## Estrutura do Repositório

O projeto segue uma arquitetura cliente-servidor desacoplada em duas pastas principais, orquestradas por automação compartilhada na raiz:

### 1. `Reservas-ETEDAF-API-main/` — Backend (API REST)
* **Stack:** Node.js 24, Express, Turso/LibSQL (`@libsql/client`), Resend (e-mails transacionais), Zod (validação de payloads), `express-rate-limit`, Helmet (com CSP), `compression`, Pino (`pino` + `pino-http` com mascaramento de segredos) e **Sentry** (`@sentry/node` + `@sentry/profiling-node`).
* **Arquitetura em camadas:** `routes/` (`authRoutes`, `userRoutes`, `salasRoutes`, `class_reservationsRoutes`, `equipmentsRoutes`, `equipmentReservationsRoutes`) → `middleware/` (`authMiddleware`, `validate`, `rateLimiters`, `errorHandler`) → `controllers/` → `services/` (`tokenService`, `emailService`) → `repositories/` (`userRepository`, `reservationRepository`, `salaRepository`, `equipmentRepository`, `equipmentReservationRepository`), inicialização de monitoramento em `instrument.js` e scripts de banco em `db/` (`schema.sql`, `migrate.js`, `seed.js`).
* **Principais recursos:**
  * Autenticação por JWT em cookies `httpOnly` (`access_token` e `refresh_token` com limpeza automática de tokens expirados).
  * Recuperação e redefinição de senha com **link de uso único** (fingerprint da senha no token) e invalidação imediata de sessões anteriores.
  * Gestão de usuários (`/api/users`): aprovação/rejeição com notificação por e-mail via Resend (com escape HTML), alteração de papel (`teacher` / `admin`) com proteção contra auto-rebaixamento e garantia mínima de **2 administradores ativos**.
  * Gestão de salas (`/api/salas`): listagem autenticada (com filtro `?onlyActive=true`) e CRUD administrativo com suporte a descrição, **status de manutenção** (`active`) e bloqueio de exclusão quando há reservas vinculadas.
  * Gestão de reservas (`/api/class_reservations`): criação, edição e exclusão em **transação atômica** (`db.transaction('write')`) com tabela `reservation_slots` (`UNIQUE(class_id, date, slot)`), trilha de auditoria (`updated_at`, `updated_by` e `reservation_cancellations`), autorização por dono/admin, filtros por `date`, `classId`, `month`, `from`/`to` e `mine=true`, retornando `teacherName` e `className` via `LEFT JOIN`.
  * Gestão de equipamentos (`/api/equipments`) e reservas de equipamentos (`/api/equipment_reservations`): catálogo dinâmico de projetores e caixas de som com status de manutenção (`active`), reserva de 1 item ou combinação projetor + caixa em transação atômica (`equipment_reservation_slots` com `UNIQUE(equipment_id, date, slot)`), auditoria de cancelamentos (`equipment_reservation_cancellations`) e bloqueio de exclusão com reservas vinculadas.
  * Política de versão mínima para o aplicativo Android (`/api/app/bootstrap`).

### 2. `Reservas-ETEDAF-main/` — Frontend Web e App Android
* **Stack:** Angular 22 (builder `application`/esbuild, TypeScript 6) + Ionic 9 + Capacitor 9 (`appId: br.com.etedaf.reservas`, nome **On Lab**), PWA (`manifest.webmanifest`) e monitoramento de erros, tracing e Session Replay com **Sentry** (`@sentry/angular`), mantendo a estética retrô clássica da instituição.
* **Principais recursos:**
  * Sessão segura por cookies `httpOnly` (`AuthInterceptor` com renovação automática em respostas `401`) sem persistência de tokens em `localStorage`, com suporte seguro a redirecionamento pós-login (`?redirect=`).
  * Portal da comunidade escolar na raiz web (`/`, iniciativa independente sem vínculo oficial/institucional com órgãos públicos) com acesso ao **On Lab** (`/onlab/login`) e ao sistema **TAG** (`https://tag.etedaf.com.br`, repositório separado `NITE2SERVER/TAG-Tecnologia-de-Acesso-e-Gest-o`). No app Android (`PortalGuard`), `/` redireciona automaticamente para `/onlab/home` (se autenticado) ou `/onlab/login` (com proteção de timeout no cold start); `/onlab/login` abre imediatamente e verifica sessão em segundo plano. Redirects das URLs antigas para `/onlab/*` preservam `?token=`, e rewrite SPA está configurado em `vercel.json`.
  * Fluxo de reservas: escolha de sala ativa (`/onlab/reserva-sala`), calendário semanal (`/onlab/home/reserva-sala/:id/calendario`), **Reserva de Equipamentos** (`/onlab/reserva-equipamentos` com modais para reservar/cancelar e tabela de agendamentos do dia), painel **Minhas Reservas** (`/onlab/minhas-reservas` com abas Salas e Equipamentos) com cancelamento rápido, e consulta de **Agendamentos** (`/onlab/agendamentos`) com navegação mensal, busca e exportação CSV.
  * Área administrativa (`/onlab/gestao`, protegida por `AuthGuard` + `AdminGuard`): professores pendentes, professores cadastrados (com busca e confirmação), **Gerenciar Salas** (`/onlab/gestao/gerenciar-salas`, incluindo alternância Ativa / Em manutenção) e **Gerenciar Equipamentos** (`/onlab/gestao/gerenciar-equipamentos`).
  * Feedback padronizado via `NotificationService` (`IonToast` e `IonAlert` de confirmação), acessibilidade validada com `axe-core` e verificação de atualização obrigatória no Android (`AppUpdateService`).

---

## Qualidade, Testes e Automação

Na raiz do repositório estão configuradas as ferramentas compartilhadas de governança e integração contínua:

* **Padronização e Lint:** `.editorconfig`, ESLint 9 (flat config `eslint.config.mjs` na API e no Frontend, com `angular-eslint@22`) + Prettier (`eslint-config-prettier`), `lint-staged` (`lint-staged.config.mjs`) via Husky (`.husky/pre-commit`) e **Commitlint** (`.husky/commit-msg` com Conventional Commits).
* **Código morto e dependências:** Knip (`npm run knip:api` e `npm run knip:web`) e **Dependabot** (`.github/dependabot.yml`).
* **Testes:**
  * **Backend:** `node --test` (unitários e integração em `tests/integration.app.test.js`) e Vitest (`npm run test:api`).
  * **Frontend:** Karma/Jasmine (`ng test` / `test:ci`), Vitest (`npm run test:web`) e Playwright + `axe-core` para testes E2E e acessibilidade (`npm run test:e2e`).
* **CI Unificado:** Pipeline no GitHub Actions em `.github/workflows/lint-and-format.yml` executando Gitleaks (scan de segredos), Prettier, ESLint, `npm audit --omit=dev`, `node --test`, Vitest, Karma/Jasmine, build de produção (`ng build`) e Playwright + `axe-core`.

---

## Comandos Rápidos (na raiz)

```bash
# Instalar dependências da raiz e ativar hooks do Husky
npm install
npm run prepare

# Banco de dados Turso (Backend)
npm --prefix Reservas-ETEDAF-API-main run db:migrate
npm --prefix Reservas-ETEDAF-API-main run db:seed

# Lint e formatação
npm run lint
npm run format:check
npm run format

# Análise de arquivos e dependências sem uso
npm run knip:api
npm run knip:web

# Testes (Vitest e E2E)
npm run test:api
npm run test:web
npm run test:e2e

# Testes de integração da API e build/Karma do Frontend
npm --prefix Reservas-ETEDAF-API-main run test:ci
npm --prefix Reservas-ETEDAF-main run test:ci
npm --prefix Reservas-ETEDAF-main run build

# Ambiente de desenvolvimento local (proxy /api -> http://localhost:5000 via proxy.conf.json)
npm --prefix Reservas-ETEDAF-API-main start
npm --prefix Reservas-ETEDAF-main start
```

---

## Notas de Implantação (Produção)

* **Render (API):** mantenha `FRONTEND_URL=https://www.etedaf.com.br` (apenas origem pura, sem `/onlab`) para CORS; use `ALLOWED_ORIGINS` (opcional) caso precise liberar origens extras e `FRONTEND_APP_PATH=/onlab` para compor links de e-mail; configure `RESEND_API_KEY` e `EMAIL_FROM` com domínio autenticado (`SPF`, `DKIM`, `DMARC`).
* **Vercel (Web):** publique `Reservas-ETEDAF-main/` com `vercel.json` ativo (rewrite SPA para `/onlab/*`).
* **Turso (Banco):** antes de rodar `db:migrate` em produção, faça backup prévio e execute em janela de manutenção. Em ambiente limpo, `db:seed` cria de forma idempotente as contas iniciais de teste, as 6 salas e os 7 equipamentos (`P1`–`P4`, `C1`–`C3`).
* **Android (etapa final):** somente após Web + API + Turso validados, execute `npm run build:android`, teste em aparelho/emulador (confirmando que abre direto em `/onlab/*` sem exibir `/`) e gere o `.aab` assinado no Android Studio.

Para o roteiro completo de migração para as contas oficiais (GitHub `oficial`, Turso com migração da tabela `users`, Resend, Render, Vercel/DNS com 2 projetos e Android), consulte [`MIGRACAO_PRODUCAO.md`](MIGRACAO_PRODUCAO.md).

---

## Histórico de Mudanças e Decisões Técnicas

Para detalhes sobre as correções recentes, os riscos evitados e as justificativas arquiteturais (cold start no login/app Android, isolamento de erros, CORS, limpeza explícita de slots e alinhamento com a Play Store), consulte [`CHANGELOG_DECISOES.md`](CHANGELOG_DECISOES.md).
