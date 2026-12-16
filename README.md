# Reservas ETEDAF (On Lab)

Sistema de **agendamento de salas e laboratórios escolares** desenvolvido para a ETEDAF, permitindo que professores reservem espaços e horários com controle de conflitos, e que administradores gerenciem salas, cadastros e permissões de acesso.

---

## Estrutura do Repositório

O projeto segue uma arquitetura cliente-servidor desacoplada em duas pastas principais, orquestradas por automação compartilhada na raiz:

### 1. `Reservas-ETEDAF-API-main/` — Backend (API REST)
* **Stack:** Node.js 24, Express, Turso/LibSQL (`@libsql/client`), Resend (e-mails transacionais), Zod (validação de payloads), `express-rate-limit`, Helmet (com CSP), `compression` e Pino (`pino` + `pino-http` com mascaramento de segredos).
* **Arquitetura em camadas:** `routes/` → `middleware/` (`authMiddleware`, `validate`, `rateLimiters`, `errorHandler`) → `controllers/` → `services/` (`tokenService`, `emailService`) → `repositories/` (`userRepository`, `reservationRepository`, `salaRepository`) e referência de schema em `db/schema.sql`.
* **Principais recursos:**
  * Autenticação por JWT em cookies `httpOnly` (`access_token` e `refresh_token` com limpeza automática de tokens expirados).
  * Recuperação e redefinição de senha com **link de uso único** (fingerprint da senha no token) e invalidação imediata de sessões anteriores.
  * Gestão de usuários (`/api/users`): aprovação/rejeição com notificação por e-mail via Resend, alteração de papel (`teacher` / `admin`) com proteção contra auto-rebaixamento e garantia mínima de **2 administradores ativos**.
  * Gestão de salas (`/api/salas`): listagem autenticada e CRUD administrativo com bloqueio de exclusão quando há reservas vinculadas.
  * Gestão de reservas (`/api/class_reservations`): criação, edição e exclusão com validação de conflito de horários em criação e edição, autorização por dono/admin, filtros por `date`, `classId`, `month`, `from`/`to` e `mine=true`, retornando `teacherName` e `className` via `LEFT JOIN`.
  * Política de versão mínima para o aplicativo Android (`/api/app/bootstrap`).

### 2. `Reservas-ETEDAF-main/` — Frontend Web e App Android
* **Stack:** Angular 18 (builder `application`/esbuild) + Ionic 8 + Capacitor 7 (`appId: br.com.etedaf.reservas`, nome **On Lab**), mantendo a estética retrô clássica da instituição.
* **Principais recursos:**
  * Sessão segura por cookies `httpOnly` (`AuthInterceptor` com renovação automática em respostas `401`) sem persistência de tokens em `localStorage`.
  * Fluxo de reservas: escolha de sala (`/reserva-sala`), calendário semanal (`/home/reserva-sala/:id/calendario`), painel **Minhas Reservas** (`/minhas-reservas`) com cancelamento rápido, e consulta de **Agendamentos** (`/agendamentos`) com navegação mensal, busca e exportação CSV.
  * Área administrativa (`/gestao`, protegida por `AuthGuard` + `AdminGuard`): professores pendentes, professores cadastrados (com busca e confirmação) e **Gerenciar Salas** (`/gestao/gerenciar-salas`).
  * Feedback padronizado via `NotificationService` (`IonToast` e `IonAlert` de confirmação) e verificação de atualização obrigatória no Android (`AppUpdateService`).

---

## Qualidade, Testes e Automação

Na raiz do repositório estão configuradas as ferramentas compartilhadas de governança e integração contínua:

* **Padronização e Lint:** `.editorconfig`, ESLint + Prettier (`eslint-config-prettier`), `lint-staged` (`lint-staged.config.mjs`) via Husky (`.husky/pre-commit`) e **Commitlint** (`.husky/commit-msg` com Conventional Commits).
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
```
