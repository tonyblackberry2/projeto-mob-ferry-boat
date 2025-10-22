# 🚀 Configuração dos Frontends SIA-GF

Este documento contém as instruções para configurar e executar os dois aplicativos frontend do sistema SIA-GF.

## 📋 Pré-requisitos

- Node.js 18+ instalado
- Backend SIA-GF rodando em `http://localhost:3000`
- Navegador moderno (Chrome, Firefox, Safari, Edge)

## 🏗️ Estrutura dos Projetos

```
sia-gf-project/
├── backend-sia-gf/          # API NestJS
├── frontend-admin/          # App para Operadores (Porta 3001)
├── frontend-mobile/         # App para Passageiros (Porta 3002)
└── docs/                   # Documentação
```

## 🔧 Configuração do Frontend Admin

### 1. Navegar para o diretório
```bash
cd frontend-admin
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Executar em desenvolvimento
```bash
npm run dev
```

### 4. Acessar no navegador
- **URL**: http://localhost:3001
- **Credenciais**: scanner@teste.com / 123456

## 📱 Configuração do Frontend Mobile

### 1. Navegar para o diretório
```bash
cd frontend-mobile
```

### 2. Instalar dependências
```bash
npm install
```

### 3. Executar em desenvolvimento
```bash
npm run dev
```

### 4. Acessar no navegador
- **URL**: http://localhost:3002
- **Credenciais**: passageiro@teste.com / 123456

## 🌐 URLs dos Aplicativos

| Aplicativo | URL | Porta | Descrição |
|------------|-----|-------|-----------|
| **Backend API** | http://localhost:3000 | 3000 | API NestJS |
| **Admin** | http://localhost:3001 | 3001 | Interface para Operadores |
| **Mobile** | http://localhost:3002 | 3002 | Interface para Passageiros |

## 🔄 Fluxo de Teste Completo

### 1. Preparação
1. Inicie o backend: `cd backend-sia-gf && npm run start:dev`
2. Inicie o admin: `cd frontend-admin && npm run dev`
3. Inicie o mobile: `cd frontend-mobile && npm run dev`

### 2. Teste do Admin (Operador)
1. Acesse http://localhost:3001
2. Faça login com: scanner@teste.com / 123456
3. Na tela de scanner, digite um ticketId
4. Clique em "Validar Bilhete"
5. Veja o resultado e histórico

### 3. Teste do Mobile (Passageiro)
1. Acesse http://localhost:3002
2. Faça login com: passageiro@teste.com / 123456
3. Veja seu bilhete com QR Code
4. Clique em "Entrar na Fila"
5. Acompanhe sua posição na fila em tempo real

## 🛠️ Scripts Disponíveis

### Frontend Admin
```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview do build
npm run lint         # Linting do código
```

### Frontend Mobile
```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview do build
npm run lint         # Linting do código
```

## 🎨 Tecnologias Utilizadas

### Ambos os Frontends
- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **Tailwind CSS** para estilização
- **Material UI** para componentes
- **Zustand** para gerenciamento de estado
- **Axios** para requisições HTTP
- **React Router** para navegação

### Específico do Mobile
- **Socket.io Client** para WebSocket
- **QRCode.react** para geração de QR Codes

## 🔧 Configurações Avançadas

### Variáveis de Ambiente
Os aplicativos usam URLs hardcoded, mas podem ser configurados via variáveis de ambiente:

```bash
# Frontend Admin
VITE_API_URL=http://localhost:3000

# Frontend Mobile  
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

### Build para Produção
```bash
# Admin
cd frontend-admin
npm run build
# Arquivos gerados em dist/

# Mobile
cd frontend-mobile
npm run build
# Arquivos gerados em dist/
```

## 🐛 Solução de Problemas

### Erro de CORS
- Verifique se o backend está rodando
- Confirme as URLs de API nos serviços

### WebSocket não conecta
- Verifique se o backend suporta WebSocket
- Confirme a URL do WebSocket

### Erro de autenticação
- Verifique se as credenciais estão corretas
- Confirme se o backend está processando login

## 📱 Teste em Dispositivos Móveis

Para testar o frontend mobile em dispositivos reais:

1. Descubra o IP da sua máquina: `ipconfig` (Windows) ou `ifconfig` (Mac/Linux)
2. Acesse: `http://SEU_IP:3002` no dispositivo móvel
3. Certifique-se de que o dispositivo está na mesma rede

## 🎯 Próximos Passos

1. **Teste Completo**: Execute o fluxo completo de teste
2. **Customização**: Ajuste cores e estilos conforme necessário
3. **Deploy**: Configure para ambiente de produção
4. **Monitoramento**: Implemente logs e métricas

## 📞 Suporte

Em caso de problemas:
1. Verifique os logs do console do navegador
2. Confirme se todas as dependências estão instaladas
3. Teste a conectividade com o backend
4. Verifique as configurações de rede e firewall
