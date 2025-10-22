# Plano de Testes Locais (E2E) — SIA-GF

> Guia do fluxo de testes locais para backend e mobile, incluindo endpoints e eventos em tempo real.

## Pré-requisitos
- Node.js LTS instalado
- MongoDB Atlas (ou instância local) com URI válido
- Expo CLI (via `npx`)
- Variáveis de ambiente configuradas no `backend-sia-gf/.env`

## 1) Subir o Backend (NestJS)
```bash
cd backend-sia-gf
npm install
npm run start:dev
```
- URL base esperada: `http://localhost:3000` (ou conforme `PORT`)
- API base usada pelo mobile: `http://192.168.1.10:3000/api` (ajuste IP conforme sua rede)

## 2) Subir o Mobile (Expo)
```bash
cd frontend-mobile
npm install
npx expo start
```
- Teste no Expo Go (Android/iOS). O mobile espera alcançar o backend pelo IP local (ex.: `192.168.1.10`).

## 3) Endpoints para Teste Manual
> Use Postman/Insomnia. Todos os endpoints sob a rota `/api`.

1. Autenticação
   - Método: `POST /api/auth/login`
   - Body (JSON):
     ```json
     { "email": "user@example.com", "password": "secret" }
     ```
   - Esperado (200): `{ accessToken: string, role: "passenger" | "operator", user: { id, name, email } }`

2. Bilhete Atual do Passageiro
   - Método: `GET /api/bilhetes/current`
   - Header: `Authorization: Bearer <token>`
   - Esperado (200): `{ id, qrPayload, ... }` (ou `_id`/`qrCode`)

3. Status da Fila
   - Método: `GET /api/queue/status`
   - Header: `Authorization: Bearer <token>` (se aplicável)
   - Esperado (200): `{ items: Array<{ ticketId, passengerName, ... }> }` ou um array simples.

4. Validação de Bilhete (Scanner)
   - Método: `POST /api/checkin/validate`
   - Header: `Authorization: Bearer <token>` (operador)
   - Body (JSON):
     ```json
     { "code": "<conteudo-do-qr>" }
     ```
   - Esperado (200): `{ valid: boolean }` ou `{ ok: true }`.

## 4) Evento Tempo Real (socket.io)
- Conexão: `ws://192.168.1.10:3000` (ajustar IP)
- Autenticação via `auth: { token: <JWT> }`
- Eventos:
  - Cliente (passageiro) emite: `queue:join` com `{ ticketId }`
  - Servidor envia: `queue:position` com `{ position }`

## 5) Fluxos a Validar no App
- Login como passageiro: ver QR e posição na fila atualizando.
- Login como operador: acessar "Ver Fila" e "Iniciar Scanner".
- Scanner: ao ler QR válido, obter confirmação de embarque.

## 6) Checklist Rápido
- [ ] Backend sobe sem erros e conecta no Mongo
- [ ] Login retorna `accessToken` e `role`
- [ ] `/bilhetes/current` retorna dados do bilhete ativo
- [ ] `/queue/status` retorna lista coerente
- [ ] `/checkin/validate` responde conforme bilhete
- [ ] Evento `queue:position` recebido pelo app
- [ ] App acessível via Expo Go no dispositivo físico
