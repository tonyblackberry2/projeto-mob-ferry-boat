# API Checklist — SIA-GF

> Referência rápida para testar endpoints via Postman/Insomnia.

## Autenticação
- Método: POST
- URL: `/api/auth/login`
- Body:
```json
{ "email": "user@example.com", "password": "secret" }
```
- Sucesso 200:
```json
{ "accessToken": "...", "role": "passenger", "user": { "id": "...", "name": "..." } }
```
- Erros comuns: 401 credenciais inválidas

## Bilhete Atual
- Método: GET
- URL: `/api/bilhetes/current`
- Headers: `Authorization: Bearer <token>`
- Sucesso 200 (exemplo):
```json
{ "id": "...", "qrPayload": "..." }
```

## Fila (Status)
- Método: GET
- URL: `/api/queue/status`
- Headers: `Authorization: Bearer <token>` (se aplicável)
- Sucesso 200 (exemplo):
```json
{ "items": [ { "ticketId": "...", "passengerName": "..." } ] }
```

## Check-in / Validação
- Método: POST
- URL: `/api/checkin/validate`
- Headers: `Authorization: Bearer <token>` (operador)
- Body:
```json
{ "code": "<conteudo-do-qr>" }
```
- Sucesso 200 (exemplo):
```json
{ "valid": true }
```
- Erros comuns: 400 payload inválido, 401/403 não autorizado

## WebSocket
- URL: `ws://<host>:3000`
- Auth: `auth: { token: <JWT> }`
- Eventos:
  - Emitir: `queue:join` -> `{ ticketId }`
  - Receber: `queue:position` -> `{ position }`
