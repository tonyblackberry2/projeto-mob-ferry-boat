# Plano de Deploy — SIA-GF

> Orientações para testes externos e deploy em ambientes gerenciados.

## Teste Externo (Rede)
- Opção 1: `ngrok http 3000` para expor o backend local.
- Opção 2: IP público/porta aberta no roteador (com firewall configurado).
- Ajuste `API_URL` e `SOCKET_URL` no mobile para endereço público.

## Deploy Backend
- Plataformas sugeridas: Render, Railway ou AWS EC2.
- Passos gerais:
  1. Criar serviço Node 18+.
  2. Definir variáveis de ambiente: `MONGODB_URI`, `JWT_*`, `TWILIO_*`, `FIREBASE_*`.
  3. Build/Start: `npm run start:prod` (ajuste conforme Nest conf).
  4. Habilitar WebSockets (porta liberada, sticky se necessário).

## Banco de Dados
- MongoDB Atlas recomendado.
- Criar usuário e restringir IPs.
- Usar `MONGODB_URI` com parâmetros de retry/timeout adequados.

## Mobile
- Expo Go para testes; para distribuição, usar EAS Build/TestFlight/Play Store.
- Parametrizar `API_URL`/`SOCKET_URL` por `.env`/Configs do app.

## Checklist Final
- [ ] Autenticação funcionando com JWT
- [ ] Fila em tempo real recebendo `queue:position`
- [ ] Scanner validando bilhetes
- [ ] CORS configurado para origens web/mobile
- [ ] Logs e monitoramento básicos ativos
