# SIA-GF Admin - Sistema de Controle de Acesso

Aplicativo web para operadores do sistema SIA-GF, desenvolvido com React, TypeScript, Tailwind CSS e Material UI.

## 🚀 Funcionalidades

- **Login Seguro**: Autenticação JWT com credenciais de teste
- **Scanner de Bilhetes**: Validação de bilhetes com feedback visual
- **Histórico**: Lista das últimas validações realizadas
- **Design Responsivo**: Interface adaptável para desktop e tablet
- **Animações Suaves**: Transições e feedback visual moderno

## 🛠️ Tecnologias

- **React 18** com TypeScript
- **Vite** para build e desenvolvimento
- **Tailwind CSS** para estilização
- **Material UI** para componentes
- **Zustand** para gerenciamento de estado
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

O aplicativo se conecta ao backend em `http://localhost:3000`.

### Credenciais de Teste
- **Email**: scanner@teste.com
- **Senha**: 123456

## 🎨 Design

- **Cores**: Paleta azul moderna com gradientes
- **Tipografia**: Inter font para melhor legibilidade
- **Componentes**: Cards com bordas arredondadas e sombras suaves
- **Animações**: Fade-in, slide-in e pulse effects
- **Responsividade**: Layout adaptável para diferentes telas

## 📱 Páginas

1. **Login**: Autenticação com feedback visual
2. **Scanner**: Validação de bilhetes com histórico

## 🔐 Autenticação

- Token JWT armazenado no localStorage
- Interceptadores automáticos para requisições
- Logout automático em caso de token inválido

## 🎯 Funcionalidades Principais

- Validação de bilhetes em tempo real
- Histórico das últimas 10 validações
- Feedback visual claro (sucesso/erro)
- Interface intuitiva e responsiva