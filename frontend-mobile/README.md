# SIA-GF Mobile - Sistema de Bilhetes

Aplicativo mobile para passageiros do sistema SIA-GF, desenvolvido com React, TypeScript, Tailwind CSS e Material UI.

## 🚀 Funcionalidades

- **Login Seguro**: Autenticação JWT com credenciais de teste
- **Meu Bilhete**: Visualização do bilhete ativo com QR Code
- **Fila de Acesso**: Sistema de fila em tempo real via WebSocket
- **Design Mobile-First**: Interface otimizada para dispositivos móveis
- **Animações Suaves**: Transições e feedback visual moderno

## 🛠️ Tecnologias

- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **Tailwind CSS** para estilização
- **Material UI** para componentes
- **Zustand** para gerenciamento de estado
- **Socket.io** para WebSocket em tempo real
- **QRCode.react** para geração de QR Codes
- **Axios** para requisições HTTP
- **React Router** para navegação

## 📦 Instalação

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🔧 Configuração

O aplicativo se conecta ao backend em `http://192.168.1.6:3000` e WebSocket em `ws://192.168.1.6:3000`.

### Credenciais de Teste
- **Email**: passageiro@teste.com
- **Senha**: 123456

## 🎨 Design

- **Cores**: Paleta azul moderna com gradientes
- **Tipografia**: Inter font para melhor legibilidade
- **Componentes**: Cards com bordas arredondadas e sombras suaves
- **Animações**: Fade-in, slide-in, bounce e pulse effects
- **Mobile-First**: Layout otimizado para dispositivos móveis

## 📱 Páginas

1. **Login**: Autenticação com feedback visual
2. **Meu Bilhete**: Visualização do bilhete com QR Code
3. **Fila**: Sistema de fila em tempo real

## 🔐 Autenticação

- Token JWT armazenado no localStorage
- Interceptadores automáticos para requisições
- Logout automático em caso de token inválido

## 🌐 WebSocket

- Conexão automática ao entrar na fila
- Atualizações de posição em tempo real
- Reconexão automática em caso de desconexão
- Eventos: `queue:join`, `queue:position`, `queue:leave`

## 🎯 Funcionalidades Principais

- **QR Code**: Geração automática do código do bilhete
- **Fila em Tempo Real**: Posição atualizada via WebSocket
- **Status Visual**: Indicadores claros de estado
- **Navegação Intuitiva**: Fluxo otimizado para mobile

## 📊 Estados da Fila

- **Conectando**: Estabelecendo conexão
- **Na Fila**: Aguardando posição
- **Sua Vez**: Pronto para ser atendido
- **Fora da Fila**: Não participando da fila

## 🎨 Animações

- **QR Code**: Animação de scan contínua
- **Posição**: Atualização suave da posição na fila
- **Transições**: Fade-in e slide-in em componentes
- **Feedback**: Pulse effects para ações importantes
