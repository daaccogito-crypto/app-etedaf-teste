# Reservas ETEDAF — Backend (API REST)

API REST em **Node.js 24 + Express** para o sistema **On Lab (ETEDAF)**, com persistência no **Turso** (`@libsql/client`), validação de payloads via **Zod**, rate limiting, logs estruturados com **Pino** e e-mails transacionais via **Resend**.

Para visão geral do monorepo, governança, CI e atividades futuras no banco Turso, consulte o [README.md](../README.md) e o [AGENTS.md](../AGENTS.md) na raiz.

## Estrutura em Camadas

* `server.js` — bootstrap Express, Helmet/CSP, `compression`, `pino-http`, CORS e rotas.
* `config/` — leitura centralizada de ambiente (`appConfig.js`) e cliente Turso (`dbTurso.js`).
* `routes/` — definição de endpoints (`/api/auth`, `/api/users`, `/api/salas`, `/api/class_reservations`).
* `middleware/` — autenticação/autorização (`authMiddleware.js`), rate limiters (`rateLimiters.js`), validação Zod (`validate.js`) e tratamento global de erros (`errorHandler.js`).
* `validators/` — schemas Zod (`schemas.js`).
* `controllers/` — orquestração HTTP e regras de negócio.
* `services/` — tokens (`tokenService.js`) e envio de e-mails com escape HTML (`emailService.js`).
* `repositories/` — queries SQL isoladas (`userRepository.js`, `reservationRepository.js`, `salaRepository.js`).
* `db/schema.sql` — referência do schema atual para documentação e testes locais.

## Comandos

```bash
npm install
npm run dev          # Desenvolvimento com nodemon
npm run lint         # ESLint 9
npm run format:check # Prettier
npm run test:ci      # Testes unitários e de integração (node --test)
npm run test:vitest  # Testes smoke (Vitest)
npm run knip         # Análise de arquivos/dependências sem uso
```
