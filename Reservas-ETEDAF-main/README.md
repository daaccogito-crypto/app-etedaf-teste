# Reservas ETEDAF (On Lab) — Frontend Web & App Android

Interface web e aplicativo Android em **Angular 22 (esbuild) + Ionic 9 + Capacitor 9 + TypeScript 6**, preservando a identidade visual retrô da instituição e consumindo a API REST com sessão baseada em cookies `httpOnly`.

Quando estiver no monorepo, consulte também o [README.md](../README.md) e o [AGENTS.md](../AGENTS.md) na raiz para governança e CI unificado.

## Principais Funcionalidades

* **Portal da Comunidade ETEDAF** (`/`) na web — iniciativa independente sem vínculo oficial/institucional com órgãos públicos — com duas caixas paralelas: **On Lab** (`/onlab/login`) e **TAG** (`https://tag.etedaf.com.br`, repositório separado `NITE2SERVER/TAG-Tecnologia-de-Acesso-e-Gest-o`). No app Android (`PortalGuard`), a abertura vai direto para `/onlab/home` (se autenticado) ou `/onlab/login` (com proteção de timeout no cold start).
* Login, cadastro com validação completa e recuperação/redefinição de senha (`/onlab/login` com verificação de sessão silenciosa não-bloqueante em segundo plano, `/onlab/reset-password` e redirecionamento seguro via `?redirect=/onlab/...`).
* **Reserva de Sala** (`/onlab/reserva-sala` — listando apenas salas ativas) e calendário semanal por sala (`/onlab/home/reserva-sala/:id/calendario`).
* **Reserva de Equipamentos** (`/onlab/reserva-equipamentos`) com calendário semanal, modais para escolher aulas/projetor/caixa de som e cancelar reservas, e tabela **Agendamentos efetuados** do dia.
* **Minhas Reservas** (`/onlab/minhas-reservas`) com abas de Salas e Equipamentos e cancelamento rápido.
* **Agendamentos** (`/onlab/agendamentos`) com navegação mensal, busca e exportação CSV.
* **Gestão Administrativa** (`/onlab/gestao`, protegida por `AuthGuard` + `AdminGuard`): professores pendentes, professores cadastrados (com busca e confirmação), **Gerenciar Salas** (`/onlab/gestao/gerenciar-salas`, incluindo alternância Ativa / Em manutenção) e **Gerenciar Equipamentos** (`/onlab/gestao/gerenciar-equipamentos`).
* Rotas antigas sem `/onlab` redirecionam automaticamente para `/onlab/*` (preservando `?token=` e links da Play Store). Rewrite SPA em `vercel.json`.
* Feedback padronizado via `NotificationService` (`IonToast` / `IonAlert`), monitoramento com **Sentry** (`@sentry/angular`), suporte PWA e verificação de atualização obrigatória no Android (`AppUpdateService`).

## Desenvolvimento Local

O servidor de desenvolvimento usa proxy em `proxy.conf.json` redirecionando `/api` para `http://localhost:5000` (mantenha a API rodando localmente na porta `5000`).

## Comandos

```bash
npm install
npm start             # Servidor local (http://localhost:4200, proxy /api -> :5000)
npm run lint          # ESLint 9 (flat config + angular-eslint 22)
npm run format:check  # Prettier
npm run test:vitest   # Testes unitários/smoke (Vitest 5)
npm run test:ci       # Testes de componentes/serviços (Karma/Jasmine)
npm run build         # Build de produção (esbuild -> www/)
npm run test:e2e      # Testes E2E + acessibilidade (Playwright + axe-core)
npm run knip          # Análise de arquivos/dependências sem uso
npm run build:android # Build + npx cap sync android (etapa final)
```

Para detalhes do processo de release Android (etapa final, após validar Web + API + Turso), consulte [android-release.md](android-release.md).
