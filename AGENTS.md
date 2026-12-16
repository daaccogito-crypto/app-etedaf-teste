# AGENTS.md

Este documento define as diretrizes permanentes de engenharia, segurança e qualidade para qualquer agente ou modelo de IA trabalhando neste repositório.

---

## 1. Visão Geral da Arquitetura

O repositório segue uma arquitetura cliente-servidor desacoplada:

* `Reservas-ETEDAF-API-main/` — **Backend (API REST)** em Node.js + Express em camadas (`routes/`, `middleware/`, `validators/`, `controllers/`, `services/`, `repositories/`), persistência em Turso (`@libsql/client`), autenticação via JWT em cookies `httpOnly`, validação com Zod, rate limiting, logs estruturados com Pino e envio de e-mails transacionais via Resend.
* `Reservas-ETEDAF-main/` — **Frontend Web e App Android** em Angular (builder `application`/esbuild) + Ionic + Capacitor, consumindo exclusivamente a API REST com envio de credenciais por cookie (`withCredentials: true`) e preservando a identidade visual retrô definida para o projeto.
* **Raiz do repositório** — automação compartilhada de qualidade (`.editorconfig`, Prettier, Husky, `lint-staged`, Commitlint, Dependabot e pipeline unificado de CI com Gitleaks, lint, testes, build e Playwright + `axe-core`).

---

## 2. Forma de Trabalho Esperada

Ao executar qualquer tarefa:

1. Compreenda o objetivo e verifique o impacto em autenticação, autorização, dados e contratos entre frontend e backend.
2. Implemente o menor recorte necessário para resolver o problema sem introduzir regressões.
3. Escreva ou atualize testes proporcionais à mudança.
4. Execute lint, formatação, testes e build relevantes antes de concluir.
5. Utilize mensagens de commit no padrão **Conventional Commits** (validado pelo Commitlint).
6. Mantenha a documentação coerente quando houver mudança arquitetural ou de contrato.

---

## 3. Regras Obrigatórias

### Segurança e Autenticação
* Nunca exponha segredos, senhas, hashes, tokens, cookies ou payloads sensíveis em logs (utilize o logger Pino com `redact`), respostas de erro ou arquivos versionados.
* Nunca retorne `password` ou campos sensíveis em respostas da API; utilize os serializadores seguros do backend.
* Não armazene `access_token` ou `refresh_token` em `localStorage` ou `sessionStorage` no frontend; preserve o modelo de sessão baseado em cookies `httpOnly` com `withCredentials: true`.
* Toda rota administrativa deve exigir autenticação (`authenticate`) e verificação de papel (`adminOnly`) no backend, e proteção equivalente (`AuthGuard` + `AdminGuard`) no frontend.
* Nunca permita que um administrador altere o próprio papel nem que o número de administradores aprovados fique abaixo de **2**.
* Operações de criação e edição de reservas devem validar conflitos de horário no backend; edição e exclusão devem validar que o solicitante é o dono do recurso ou administrador.
* Valide payloads de entrada com schemas Zod e sanitize/escape dados de usuário antes de interpolá-los em templates HTML (como e-mails transacionais).
* Nunca quebre os fluxos essenciais: login, logout, renovação de sessão, recuperação/redefinição de senha (token de uso único), aprovação/rejeição de cadastros, alteração de papel, gestão de salas e gestão de reservas.

### Qualidade, UX e Verificação
* Não deixe o repositório com lint, formatação, testes ou build quebrados.
* Utilize `NotificationService` (`IonToast` / `IonAlert`) no frontend em vez de `window.alert()` nativo.
* Antes de alterar políticas de CORS, CSP, cookies ou sessão, valide a compatibilidade entre ambiente local, produção web e WebView Android (Capacitor).
* Não execute alterações estruturais no banco **Turso** sem planejamento e aprovação humana explícita.
* **Ordem de entrega mobile (Android Studio):** a compilação nativa, testes no Android Studio e geração de `.aab` para a Play Store são a **última etapa** do projeto — só devem ser executados depois que todo o sistema (Frontend Web + API + banco Turso) estiver testado e funcionando conforme o esperado.

---

## 4. Áreas Sensíveis

Trate alterações nos seguintes módulos com cautela redobrada e validação explícita:

* **Backend:** `server.js`, `config/appConfig.js`, `middleware/authMiddleware.js`, `middleware/rateLimiters.js`, `validators/schemas.js`, `services/tokenService.js`, `services/emailService.js`, `repositories/`, `controllers/authController.js`, `controllers/userController.js`, `controllers/class_reservationsController.js`, `controllers/classController.js`.
* **Frontend:** `src/app/services/auth.service.ts`, `src/app/interceptors/auth.interceptor.ts`, `src/app/guards/`, `src/environments/`, `capacitor.config.ts`, `src/index.html` (CSP) e páginas de gestão, calendário e reservas.

---

## 5. Mudanças que Exigem Confirmação Humana

Solicite confirmação explícita antes de realizar:

* Alterações de schema, migrações ou criação de tabelas/índices no banco de dados **Turso**.
* Troca de framework, banco de dados, provedor de e-mail ou estratégia de autenticação/sessão.
* Alteração de URLs públicas ou variáveis de ambiente de produção.
* Remoção de funcionalidades administrativas ou de fluxos críticos de negócio.

---

## 6. Comandos de Validação

* **Raiz:** `npm run lint`, `npm run format:check`, `npm run knip:api`, `npm run knip:web`, `npm run test:api`, `npm run test:web`, `npm run test:e2e`.
* **Backend (`Reservas-ETEDAF-API-main`):** `npm run lint`, `npm run format:check`, `npm run test:ci`, `npm run test:vitest`, `npm run knip`.
* **Frontend (`Reservas-ETEDAF-main`):** `npm run lint`, `npm run format:check`, `npm run test:ci`, `npm run test:vitest`, `npm run build`, `npm run test:e2e`.

---

## 7. Boas Práticas e Recomendações Extras para o Novo Projeto

Recomendações de arquitetura e segurança para evolução futura ou reaproveitamento em novos projetos:

* **Uso único do link de redefinição (Single-Use Token):** Incluir o fingerprint da senha atual no payload do token de reset (ou armazenar o hash do token no banco marcando-o como consumido) para invalidar o link imediatamente após o primeiro uso, mesmo antes da expiração.
* **Proteção contra abuso (Rate Limiting):** Aplicar limite de requisições por IP e por e-mail em rotas sensíveis (como `/login` e `/forgot-password`) para mitigar força bruta e disparo em massa de e-mails.
* **Proteção contra enumeração de contas:** Manter respostas genéricas e consistentes em fluxos como recuperação de senha para não revelar quais e-mails estão cadastrados.
* **Domínio de e-mail autenticado:** Configurar registros DNS (`SPF`, `DKIM` e `DMARC`) no provedor de e-mail transacional antes de publicar em produção.
* **Cobertura de testes de ponta a ponta:** Garantir testes automatizados cobrindo autenticação, autorização por papel, detecção de conflito de reservas, acessibilidade e fluxos críticos de recuperação de senha.

---

## 8. Atividades Futuras Dependentes de Alteração no Banco Turso

As melhorias abaixo exigem migração ou alteração estrutural no banco de dados **Turso** e devem ser planejadas e aplicadas com janela de manutenção e backup prévio:

* **Normalização atômica de horários (`reservation_slots`):** Criar tabela filha `reservation_slots (reservation_id, class_id, date, slot)` com constraint `UNIQUE(class_id, date, slot)` para eliminar de forma definitiva qualquer condição de corrida (*race condition*) na criação/edição simultânea de reservas.
* **Criação de índices de performance no Turso:**
  * `CREATE INDEX IF NOT EXISTS idx_reservations_class_date ON class_reservations(classId, date);`
  * `CREATE INDEX IF NOT EXISTS idx_reservations_teacher ON class_reservations(teacherId);`
  * `CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);`
  * `CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires ON refresh_tokens(expires_at);`
  * `CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users(email);`
* **Status/Manutenção de salas em `classes`:** Adicionar coluna `active INTEGER NOT NULL DEFAULT 1` (e opcionalmente `description` / `capacity`) na tabela `classes` para permitir colocar salas em manutenção sem excluí-las.
* **Trilha de auditoria em reservas (`class_reservations`):** Adicionar colunas `updated_at`, `updated_by` e tabela de histórico/cancelamento (`cancelled_at`, `cancelled_by`) para rastreabilidade administrativa.
* **Migrações versionadas automatizadas:** Adotar execução automatizada de scripts SQL incrementais a partir de `Reservas-ETEDAF-API-main/db/schema.sql` em pipeline dedicado de banco de dados.
