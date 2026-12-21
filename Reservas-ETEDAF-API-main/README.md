# Reservas ETEDAF — Backend (API REST)

API REST em **Node.js 24 + Express 4** para o sistema **On Lab (ETEDAF)**, com persistência no **Turso** (`@libsql/client`), autenticação via JWT em cookies `httpOnly`, validação de payloads via **Zod**, rate limiting, logs estruturados com **Pino**, e-mails transacionais via **Resend** e monitoramento com **Sentry**.

Quando estiver no monorepo, consulte também o [README.md](../README.md) e o [AGENTS.md](../AGENTS.md) na raiz para governança e CI unificado.

## Estrutura em Camadas

* `server.js` — bootstrap Express, Helmet/CSP, `compression`, `pino-http`, CORS, rotas, `/health` e `/api/app/bootstrap`.
* `instrument.js` — inicialização do Sentry (`@sentry/node` + `@sentry/profiling-node`).
* `config/` — leitura centralizada de ambiente (`appConfig.js`) e cliente Turso (`dbTurso.js`).
* `routes/` — definição de endpoints (`/api/auth`, `/api/users`, `/api/salas`, `/api/class_reservations`, `/api/equipments`, `/api/equipment_reservations`).
* `middleware/` — autenticação/autorização (`authMiddleware.js`), rate limiters (`rateLimiters.js`), validação Zod (`validate.js`) e tratamento global de erros (`errorHandler.js`).
* `validators/` — schemas Zod (`schemas.js`).
* `controllers/` — orquestração HTTP e regras de negócio.
* `services/` — tokens (`tokenService.js`, incluindo reset de uso único via fingerprint da senha) e envio de e-mails com escape HTML (`emailService.js`).
* `repositories/` — queries SQL isoladas (`userRepository.js`, `reservationRepository.js`, `salaRepository.js`, `equipmentRepository.js`, `equipmentReservationRepository.js`) com transações atômicas (`db.transaction('write')`) em `reservation_slots` e `equipment_reservation_slots`.
* `db/` — schema completo (`schema.sql`), migração idempotente (`migrate.js`) e seed inicial idempotente (`seed.js`: contas de teste, 6 salas e equipamentos `P1`–`P4` e `C1`–`C3`).
* `utils/` — helpers puros, logger Pino com `redact` e serialização segura.

## Principais Recursos

* Autenticação por JWT em cookies `httpOnly` (`access_token` e `refresh_token` com limpeza de tokens expirados).
* Recuperação e redefinição de senha com **link de uso único** e invalidação imediata de sessões anteriores.
* Gestão de usuários (`/api/users`): aprovação/rejeição com e-mail via Resend, troca de papel (`teacher`/`admin`), bloqueio de auto-rebaixamento e mínimo de **2 administradores ativos**.
* Gestão de salas (`/api/salas`): listagem autenticada (`?onlyActive=true`), CRUD administrativo, descrição, status de manutenção (`active`) e bloqueio de exclusão com reservas vinculadas.
* Gestão de reservas (`/api/class_reservations`): criação, edição e exclusão atômicas via `reservation_slots` (`UNIQUE(class_id, date, slot)`), trilha de auditoria (`updated_at`, `updated_by` e `reservation_cancellations`), autorização dono/admin e filtros por `date`, `classId`, `month`, `from`/`to` e `mine=true`.
* Gestão de equipamentos (`/api/equipments`) e reservas de equipamentos (`/api/equipment_reservations`): projetores e caixas de som dinâmicos com status de manutenção (`active`), reserva individual ou combinada (projetor + caixa), controle atômico via `equipment_reservation_slots` (`UNIQUE(equipment_id, date, slot)`), trilha de cancelamentos (`equipment_reservation_cancellations`) e bloqueio de exclusão com reservas vinculadas.
* Política de versão mínima para o aplicativo Android (`GET /api/app/bootstrap`) e healthcheck (`GET /health`).

## Configuração Local

Copie `.env.example` para `.env` e preencha as variáveis obrigatórias (Turso, JWT secrets e Resend; `SENTRY_DSN` é opcional em desenvolvimento). Mantenha `FRONTEND_URL` apenas com a origem pura (ex.: `https://www.etedaf.com.br`, sem path) para o CORS, use `ALLOWED_ORIGINS` se precisar liberar origens adicionais separadas por vírgula (o domínio sem `www.` é incluído automaticamente quando `FRONTEND_URL` usa `www.`) e configure `FRONTEND_APP_PATH=/onlab` para que os links de e-mail apontem para `/onlab/login` e `/onlab/reset-password`.

## Comandos

```bash
npm install
npm run dev          # Desenvolvimento com nodemon
npm start            # Execução em produção (node server.js)
npm run db:migrate   # Aplica migrações idempotentes no Turso
npm run db:seed      # Popula dados iniciais no banco
npm run lint         # ESLint 10 (flat config)
npm run format:check # Prettier
npm run test:ci      # Testes unitários e de integração (node --test)
npm run test:vitest  # Testes smoke (Vitest 5)
npm run knip         # Análise de arquivos/dependências sem uso
```

> **Atenção em produção:** antes de executar `npm run db:migrate` no banco Turso de produção, faça backup prévio e execute em janela de manutenção.
