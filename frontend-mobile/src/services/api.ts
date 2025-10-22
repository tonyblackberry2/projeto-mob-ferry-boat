import axios from 'axios'
import { useAuthStore } from '../stores/authStore'
import { getApiConfig } from '../config/api'

const { apiUrl } = getApiConfig()

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Interceptor para adicionar token nas requisições
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Interceptor para tratar respostas
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Só faz logout automático se não for uma requisição de login
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      useAuthStore.getState().logout()
    }
    return Promise.reject(error)
  }
)

export default api
