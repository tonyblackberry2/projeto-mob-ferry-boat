// Configuração da API e WebSocket
// Para facilitar mudanças futuras de ambiente

export const API_CONFIG = {
  // ⭐️ IP da máquina local (Endereço IPv4)
  BASE_URL: 'http://192.168.1.6:3000',
  
  // Configurações de timeout
  TIMEOUT: 10000, // 10 segundos
  
  // Headers padrão
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
  },
} as const

export const SOCKET_CONFIG = {
  // ⭐️ IP da máquina local para WebSocket
  URL: 'http://192.168.1.6:3000',
  
  // Configurações de conexão
  OPTIONS: {
    transports: ['websocket'],
    autoConnect: true,
    timeout: 20000, // 20 segundos
  },
} as const

// Função para obter configuração baseada no ambiente
export const getApiConfig = () => {
  const isDevelopment = import.meta.env.DEV
  const isProduction = import.meta.env.PROD
  
  if (isDevelopment) {
    return {
      apiUrl: API_CONFIG.BASE_URL,
      socketUrl: SOCKET_CONFIG.URL,
    }
  }
  
  if (isProduction) {
    // Em produção, usar variáveis de ambiente ou configuração específica
    return {
      apiUrl: import.meta.env.VITE_API_URL || API_CONFIG.BASE_URL,
      socketUrl: import.meta.env.VITE_SOCKET_URL || SOCKET_CONFIG.URL,
    }
  }
  
  return {
    apiUrl: API_CONFIG.BASE_URL,
    socketUrl: SOCKET_CONFIG.URL,
  }
}
