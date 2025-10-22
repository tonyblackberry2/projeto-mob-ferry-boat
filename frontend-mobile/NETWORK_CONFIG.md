# 🌐 Configuração de Rede - SIA-GF Mobile

## 📋 Visão Geral

Este documento explica como configurar o IP da máquina para permitir que dispositivos móveis se conectem ao backend e WebSocket do SIA-GF.

## 🔧 Configuração Atual

### IP Configurado
- **API Backend**: `http://192.168.1.6:3000`
- **WebSocket**: `ws://192.168.1.6:3000`

### Arquivos Modificados
- `src/services/api.ts` - Configuração da API HTTP
- `src/services/socket.ts` - Configuração do WebSocket
- `src/config/api.ts` - Arquivo de configuração centralizada

## 🛠️ Como Alterar o IP

### Método 1: Arquivo de Configuração (Recomendado)
Edite o arquivo `src/config/api.ts`:

```typescript
export const API_CONFIG = {
  // ⭐️ Altere aqui o IP da sua máquina
  BASE_URL: 'http://SEU_IP_AQUI:3000',
  // ...
}

export const SOCKET_CONFIG = {
  // ⭐️ Altere aqui o IP da sua máquina
  URL: 'http://SEU_IP_AQUI:3000',
  // ...
}
```

### Método 2: Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto:

```bash
# .env
VITE_API_URL=http://SEU_IP_AQUI:3000
VITE_SOCKET_URL=http://SEU_IP_AQUI:3000
```

## 🔍 Como Descobrir o IP da Sua Máquina

### Windows (PowerShell)
```powershell
ipconfig | findstr "IPv4"
```

### Windows (CMD)
```cmd
ipconfig
```

### Linux/Mac
```bash
ifconfig | grep "inet "
```

## 📱 Testando a Conexão

### 1. Verificar se o Backend está Rodando
```bash
# No terminal do backend
cd backend-sia-gf
npm run start:dev
```

### 2. Verificar se o Frontend Mobile está Rodando
```bash
# No terminal do frontend mobile
cd frontend-mobile
npm run dev
```

### 3. Testar no Dispositivo Móvel
1. Acesse `http://SEU_IP:3002` no navegador do celular
2. Faça login com as credenciais de teste
3. Gere um bilhete e entre na fila
4. Verifique se a posição na fila é atualizada em tempo real

## 🚨 Solução de Problemas

### Erro: "Network Error" ou "Connection Refused"
- ✅ Verifique se o IP está correto
- ✅ Verifique se o backend está rodando na porta 3000
- ✅ Verifique se o firewall não está bloqueando a porta
- ✅ Verifique se o dispositivo móvel está na mesma rede Wi-Fi

### Erro: "WebSocket Connection Failed"
- ✅ Verifique se o WebSocket está configurado corretamente
- ✅ Verifique se o CORS está configurado no backend
- ✅ Verifique se a porta 3000 está liberada

### Erro: "CORS Error"
- ✅ Verifique se o backend tem CORS configurado para o IP do frontend
- ✅ Verifique se as URLs estão corretas

## 🔒 Configuração de Firewall

### Windows
1. Abra o "Windows Defender Firewall"
2. Clique em "Configurações Avançadas"
3. Clique em "Regras de Entrada"
4. Clique em "Nova Regra"
5. Selecione "Porta"
6. Digite "3000"
7. Selecione "Permitir a Conexão"
8. Aplique para todos os perfis

### Linux (UFW)
```bash
sudo ufw allow 3000
```

## 📊 Monitoramento

### Logs do Backend
```bash
# Verificar logs de conexão
tail -f logs/app.log
```

### Logs do Frontend Mobile
Abra o DevTools do navegador e verifique:
- Console para erros de JavaScript
- Network para requisições HTTP
- WebSocket para conexões em tempo real

## 🎯 Próximos Passos

1. **Teste Local**: Verifique se tudo funciona no navegador do computador
2. **Teste Mobile**: Teste no dispositivo móvel na mesma rede
3. **Teste Múltiplos Dispositivos**: Teste com vários dispositivos simultaneamente
4. **Monitoramento**: Monitore os logs para identificar problemas

## 📝 Notas Importantes

- ⚠️ **Segurança**: Nunca exponha o backend diretamente na internet sem autenticação adequada
- ⚠️ **Rede**: Certifique-se de que todos os dispositivos estão na mesma rede local
- ⚠️ **Portas**: Verifique se as portas 3000 e 3002 estão liberadas
- ⚠️ **IP Dinâmico**: Se o IP mudar, será necessário atualizar a configuração

## 🔄 Atualizações Futuras

Para facilitar futuras mudanças de IP, considere:
1. Usar variáveis de ambiente
2. Implementar descoberta automática de IP
3. Usar um serviço de DNS local
4. Implementar configuração via interface web
