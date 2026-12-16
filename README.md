# Reservas ETEDAF (On Lab)

Sistema de **agendamento de salas e laboratórios escolares** desenvolvido para a ETEDAF, permitindo que professores reservem espaços e horários com controle de conflitos, e que administradores gerenciem cadastros e permissões de acesso.

---

## Estrutura do Repositório

O projeto segue uma arquitetura cliente-servidor desacoplada em duas pastas principais:

### 1. `Reservas-ETEDAF-API-main/` — Backend (API REST)
* **Stack:** Node.js, Express, banco de dados SQLite/LibSQL no **Turso** (`@libsql/client`), envio de e-mails com **Resend**, autenticação JWT via cookies `httpOnly` (`access_token` e `refresh_token`).
* **Responsabilidades:**
  * Cadastro de professores com aprovação posterior por administradores.
  * Login, logout, refresh de sessão (`/api/auth/refresh-token`), consulta do usuário autenticado (`/api/auth/me`) e recuperação/redefinição de senha por e-mail.
  * Gestão administrativa de usuários (`/api/users`: listar pendentes/aprovados, aprovar, rejeitar e alternar papel entre `teacher` e `admin`).
  * Listagem de salas (`/api/salas`) e CRUD de reservas (`/api/class_reservations`) com validação de conflito de horários e restrição de edição/exclusão ao dono da reserva ou administrador.
  * Política de versão mínima para o aplicativo Android (`/api/app/bootstrap`).

### 2. `Reservas-ETEDAF-main/` — Frontend Web e App Android
* **Stack:** Angular 18 + Ionic 8, empacotado para Android via **Capacitor 7** (`appId: br.com.etedaf.reservas`, nome **On Lab**).
* **Responsabilidades:**
  * Autenticação e manutenção automática de sessão via cookies (`AuthInterceptor` com renovação automática em respostas `401`).
  * Fluxo de reservas: escolha de sala, visualização de calendário com horários disponíveis/ocupados, criação, edição e exclusão de agendamentos.
  * Área administrativa (`/gestao`, protegida por `AuthGuard` e `AdminGuard`) para aprovar/rejeitar professores e alterar papéis.
  * Verificação de atualização obrigatória no Android (`AppUpdateService`).

---

## Qualidade, Testes e Automação

Na raiz do repositório estão configuradas as ferramentas compartilhadas de qualidade e integração contínua:

* **Lint e Formatação:** ESLint + Prettier (com `eslint-config-prettier` e `lint-staged` via Husky no hook `.husky/pre-commit`).
* **Código morto e dependências:** Knip (`npm run knip:api` e `npm run knip:web`).
* **Testes:**
  * Backend: `node --test` (testes unitários/integração existentes) e Vitest (`npm run test:api`).
  * Frontend: Karma/Jasmine (`ng test`), Vitest (`npm run test:web`) e Playwright + `axe-core` para testes E2E e acessibilidade (`npm run test:e2e`).
* **CI:** Pipeline no GitHub Actions em `.github/workflows/lint-and-format.yml` executando Prettier, ESLint, `npm audit --omit=dev`, Vitest, `node --test` e Playwright + `axe-core`.

---

## Comandos Rápidos (na raiz)

```bash
# Instalar dependências da raiz
npm install

# Ativar hooks do Husky localmente
npm run prepare

# Lint e formatação
npm run lint
npm run format:check
npm run format

# Análise de arquivos/dependências sem uso
npm run knip:api
npm run knip:web

# Testes (Vitest e E2E)
npm run test:api
npm run test:web
npm run test:e2e
```
