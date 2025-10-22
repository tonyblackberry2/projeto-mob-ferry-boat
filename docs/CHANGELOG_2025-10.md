# CHANGELOG — Outubro/2025 — SIA-GF

> Resumo técnico das alterações e melhorias estruturais no monorepo.

## Adições
- Mobile: `frontend-mobile/App.tsx` reescrito com Context API (`AuthContext`, `QueueContext`), navegação condicional e telas:
  - `LoginScreen`, `PassengerScreen` (QR + posição na fila via socket.io), `OperatorDashboard`, `QueueScreen`, `ScannerScreen` (expo-camera).
- Backend: módulo de configuração
  - `backend-sia-gf/src/config/config.service.ts` e `config.module.ts`.
  - `backend-sia-gf/src/app.module.ts` atualizado com `MongooseModule.forRootAsync` usando `ConfigService`.
- Documentação e automação:
  - `docs/TEST_PLAN_LOCAL.md` (plano de testes E2E local).
  - `backend-sia-gf/tests/api-checklist.md` (checklist de endpoints e payloads para Postman/Insomnia).
  - `docs/DEPLOY_PLAN.md` (orientações de deploy e checklist final).

## Mudanças
- Alinhamento de URLs: API base `http://192.168.1.10:3000/api` e socket `http://192.168.1.10:3000` (parametrização futura via `.env`).

## Próximos Passos
- Criar `backend-sia-gf/.env.model` e padronizar variáveis para evitar IPs hardcoded no mobile.
- Adicionar `react-navigation` no mobile e isolar `API_URL`/`SOCKET_URL` em `.env` do Expo.
- Adicionar scripts no package.json da raiz para facilitar setup e start.

## Notas
- A chave privada do Firebase deve usar `\\n` quando armazenada em variáveis de ambiente; o `ConfigService` normaliza para `\\n -> \n` real.
