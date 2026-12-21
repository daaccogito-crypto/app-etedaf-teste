# ETEDAF API Spec

## Visão geral

O backend da ETEDAF (`Reservas-ETEDAF-API-main`) é a API REST responsável por autenticação, autorização, gestão de usuários, salas e reservas do sistema **On Lab**. Ele atende o frontend web (publicado na Vercel) e o app Android (Capacitor), gravando dados no **Turso** (LibSQL/SQLite).

## Objetivo

Fornecer uma API segura, consistente e testada para:
- registrar professores com aprovação posterior por administrador;
- autenticar usuários e gerenciar sessões por cookies `httpOnly`;
- recuperar e redefinir senha com token de uso único;
- gerenciar salas e seu status operacional (ativa / em manutenção);
- reservar, editar e cancelar horários sem condições de corrida (*race conditions*);
- manter trilha básica de auditoria em alterações e cancelamentos de reservas;
- informar política de versão mínima para o app Android (`/api/app/bootstrap`).

## Escopo atual

- login, logout, `me` e refresh de sessão (com limpeza de tokens expirados);
- cadastro com aprovação/rejeição e notificação por e-mail via Resend;
- recuperação e redefinição de senha com **token de uso único** (fingerprint da senha atual);
- listagem de professores aprovados e pendentes;
- aprovação, rejeição e troca de papel por admin (com proteção contra auto-rebaixamento e garantia mínima de **2 administradores ativos**);
- gestão de salas (`/api/salas`) com filtro `?onlyActive=true`, `description`, `active` (status de manutenção) e bloqueio de exclusão com reservas vinculadas;
- CRUD de reservas (`/api/class_reservations`) com transação atômica em `reservation_slots`, autorização dono/admin, `LEFT JOIN` para `teacherName`/`className`, filtros (`date`, `classId`, `month`, `from`/`to`, `mine=true`) e auditoria (`updated_at`, `updated_by`, `reservation_cancellations`);
- gestão de equipamentos (`/api/equipments`) e reservas de equipamentos (`/api/equipment_reservations`) para projetores e caixas de som (reserva individual ou combinada, transação atômica em `equipment_reservation_slots` e auditoria em `equipment_reservation_cancellations`);
- healthcheck (`GET /health`) e bootstrap Android (`GET /api/app/bootstrap`).

## Fora de escopo

- multi-tenant;
- painel de métricas de negócio;
- permissões granulares além de `admin` e `teacher`.

## Arquitetura

- `server.js` — bootstrap Express, Helmet/CSP, `compression`, `pino-http`, CORS, rotas, `/health` e `/api/app/bootstrap`
- `instrument.js` — inicialização do Sentry (`@sentry/node` + `@sentry/profiling-node`)
- `config/` — leitura centralizada de ambiente (`appConfig.js`) e cliente Turso (`dbTurso.js`)
- `routes/` — definição de endpoints (`/api/auth`, `/api/users`, `/api/salas`, `/api/class_reservations`, `/api/equipments`, `/api/equipment_reservations`)
- `middleware/` — autenticação/autorização (`authMiddleware.js`), rate limiters (`rateLimiters.js`), validação Zod (`validate.js`) e tratamento global de erros (`errorHandler.js`)
- `validators/` — schemas Zod (`schemas.js`)
- `controllers/` — regras de cada domínio
- `services/` — tokens (`tokenService.js`) e envio de e-mails com escape HTML (`emailService.js`)
- `repositories/` — queries SQL isoladas (`userRepository.js`, `reservationRepository.js`, `salaRepository.js`, `equipmentRepository.js`, `equipmentReservationRepository.js`)
- `db/` — `schema.sql`, `migrate.js` (idempotente) e `seed.js` (idempotente: contas iniciais, 6 salas e equipamentos `P1`–`P4` e `C1`–`C3`)
- `utils/` — helpers puros, logger Pino (com `redact`) e serialização segura
- `tests/` — testes unitários e de integração (`tests/integration.app.test.js`)

## Modelo de banco de dados (Turso)

- `users`: cadastro, papel (`teacher`/`admin`), status `approved` e índice único `idx_users_email`.
- `refresh_tokens`: tokens persistidos em forma derivada com expiração e índices `idx_refresh_tokens_token` e `idx_refresh_tokens_expires`.
- `classes`: salas com `name`, `active` (default `1`) e `description`.
- `class_reservations`: reservas com `updated_at`, `updated_by` e índices `idx_reservations_class_date` e `idx_reservations_teacher`.
- `reservation_slots`: tabela filha com `UNIQUE(class_id, date, slot)` e índice `idx_reservation_slots_res`, garantindo atomicidade na reserva de horários via `db.transaction('write')`.
- `reservation_cancellations`: trilha de auditoria de cancelamentos (`cancelled_by`, `cancelled_at`).
- `equipments`: catálogo de projetores (`projector`) e caixas de som (`speaker`) com `code` único, `name`, `active` (default `1`) e `description`.
- `equipment_reservations`: reservas de equipamentos permitindo projetor, caixa de som ou ambos (`CHECK (projector_id IS NOT NULL OR speaker_id IS NOT NULL)`).
- `equipment_reservation_slots`: tabela filha com `UNIQUE(equipment_id, date, slot)` garantindo atomicidade na reserva de equipamentos.
- `equipment_reservation_cancellations`: trilha de auditoria de cancelamentos de equipamentos.

## Modelo de autenticação

- `access_token` e `refresh_token` em cookies `httpOnly` (`withCredentials: true`).
- fallback para `Authorization: Bearer` ainda aceito no middleware para compatibilidade.
- refresh token persistido no banco em forma derivada, nunca em texto puro.
- token de redefinição de senha inclui fingerprint da senha atual (uso único) e invalida sessões anteriores ao concluir a troca.

## Requisitos funcionais

1. Usuário aprovado deve conseguir autenticar e renovar sessão.
2. Usuário não aprovado não deve acessar áreas protegidas.
3. Apenas admin pode aprovar, rejeitar, trocar papel ou gerenciar salas.
4. Um admin não pode alterar o próprio papel e o sistema deve manter no mínimo **2 administradores ativos**.
5. Apenas dono da reserva ou admin pode editar/excluir reservas.
6. Criação e edição de reservas devem validar conflitos de horário em transação atômica.
7. Recuperação de senha não deve enumerar contas e deve invalidar o link após o primeiro uso.
8. Listagens e logs nunca devem expor senhas, hashes, tokens ou segredos.

## Requisitos não funcionais

- não vazar segredos em logs (`pino` com `redact`);
- não versionar `.env`;
- validar payloads de entrada com Zod;
- aplicar rate limiting em rotas sensíveis;
- manter compatibilidade com Render, Vercel e WebView Android (`https://localhost`);
- monitorar erros e performance com Sentry quando `SENTRY_DSN` estiver configurado.

## Variáveis de ambiente

Baseado em `.env.example`:

- **Servidor e ambiente:** `PORT`, `NODE_ENV`, `LOG_LEVEL`, `FRONTEND_URL` (origem pura para CORS, ex.: `https://www.etedaf.com.br`), `ALLOWED_ORIGINS` (opcional, origens extras separadas por vírgula), `FRONTEND_APP_PATH` (default `/onlab`, usado para compor links de e-mail em `/onlab/login` e `/onlab/reset-password`)
- **JWT e tokens:** `JWT_SECRET`, `JWT_EXPIRES_IN`, `REFRESH_TOKEN_EXPIRES_IN`, `JWT_RESET_SECRET`, `RESET_TOKEN_EXPIRES_IN`
- **App Android:** `ANDROID_MINIMUM_SUPPORTED_VERSION`, `ANDROID_LATEST_VERSION`, `ANDROID_STORE_URL`, `ANDROID_UPDATE_MESSAGE`
- **Banco Turso:** `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
- **E-mail transacional (Resend):** `RESEND_API_KEY`, `EMAIL_FROM`
- **Monitoramento:** `SENTRY_DSN` (opcional em desenvolvimento)

## Estratégia de testes

- `npm run test:ci` (`node --test`): testes unitários e de integração (`tests/integration.app.test.js`)
- `npm run test:vitest`: testes smoke (Vitest 5)
- `npm run lint`, `npm run format:check` e `npm run knip`

## Estratégia de deploy

- repositório hospedado no GitHub;
- deploy automático no Render (`NODE_ENV=production`);
- executar `npm run db:migrate` no Turso de produção apenas em janela de manutenção, com backup prévio e confirmação humana explícita;
- configurar registros DNS (`SPF`, `DKIM` e `DMARC`) no provedor de e-mail antes da operação em produção.

## Riscos e pendências atuais

- confirmar aplicação da migração (`db/migrate.js`) no Turso de produção com backup prévio;
- confirmar rotação de segredos antigos no Render, caso ainda não realizada;
- manter coerência de CORS, cookies e `FRONTEND_URL` entre Render, Vercel e WebView Android.
