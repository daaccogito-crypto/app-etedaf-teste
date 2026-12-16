# Reservas ETEDAF (On Lab) — Frontend Web & App Android

Interface web e aplicativo Android em **Angular 18 (esbuild) + Ionic 8 + Capacitor 7**, preservando a identidade visual retrô da instituição e consumindo a API REST com sessão baseada em cookies `httpOnly`.

Para visão geral do monorepo, governança e CI unificado, consulte o [README.md](../README.md) e o [AGENTS.md](../AGENTS.md) na raiz.

## Principais Funcionalidades

* Login, cadastro com validação completa e recuperação/redefinição de senha.
* **Reserva de Sala** (`/reserva-sala` e calendário semanal por sala).
* **Minhas Reservas** (`/minhas-reservas`) com cancelamento rápido.
* **Agendamentos** (`/agendamentos`) com navegação mensal, busca e exportação CSV.
* **Gestão Administrativa** (`/gestao`, protegida por `AuthGuard` + `AdminGuard`): professores pendentes, professores cadastrados e **Gerenciar Salas** (`/gestao/gerenciar-salas`).
* Verificação de atualização obrigatória no Android (`AppUpdateService`).

## Comandos

```bash
npm install
npm start             # Servidor local (http://localhost:4200)
npm run lint          # ESLint (@angular-eslint + prettier)
npm run format:check  # Prettier
npm run test:vitest   # Testes unitários/smoke (Vitest)
npm run test:ci       # Testes de componentes/serviços (Karma/Jasmine)
npm run build         # Build de produção (esbuild -> www/)
npm run test:e2e      # Testes E2E + acessibilidade (Playwright + axe-core)
npm run build:android # Build + npx cap sync android
```
