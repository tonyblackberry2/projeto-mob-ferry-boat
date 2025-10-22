import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '../stores/authStore'
import { getApiConfig } from '../config/api'

class SocketService {
  private socket: Socket | null = null

  connect(): Socket {
    if (!this.socket) {
      const token = useAuthStore.getState().token
      const { socketUrl } = getApiConfig()
      
      this.socket = io(socketUrl, {
        transports: ['websocket'],
        autoConnect: true,
        auth: {
          token: token,
          userId: useAuthStore.getState().user?.id
        }
      })

      this.socket.on('connect', () => {
        console.log('[SOCKET] Conectado ao servidor')
      })

      this.socket.on('disconnect', () => {
        console.log('[SOCKET] Desconectado do servidor')
      })

      this.socket.on('connect_error', (error) => {
        console.error('[SOCKET] Erro de conexão:', error)
      })
    }

    return this.socket
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
  }

  // Entrar na fila
  joinQueue(ticketId: string, callback?: (response: any) => void) {
    if (this.socket) {
      this.socket.emit('queue:join', { ticketId }, callback)
    }
  }

  // Sair da fila
  leaveQueue(ticketId: string, callback?: (response: any) => void) {
    if (this.socket) {
      this.socket.emit('queue:leave', { ticketId }, callback)
    }
  }

  // Obter status da fila
  getQueueStatus(ticketId: string, callback?: (response: any) => void) {
    if (this.socket) {
      this.socket.emit('queue:status', { ticketId }, callback)
    }
  }

  // Escutar atualizações de posição na fila
  onQueuePosition(callback: (data: { position: number; ticketId: string }) => void) {
    if (this.socket) {
      this.socket.on('queue:position', callback)
    }
  }

  // Escutar quando for chamado
  onQueueCalled(callback: (data: { ticketId: string; message: string }) => void) {
    if (this.socket) {
      this.socket.on('queue:called', callback)
    }
  }

  // Escutar confirmação de entrada na fila
  onQueueJoinAck(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('queue:join:ack', callback)
    }
  }

  // Escutar confirmação de saída da fila
  onQueueLeaveAck(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('queue:leave:ack', callback)
    }
  }

  // Escutar resposta de status
  onQueueStatusResponse(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('queue:status:response', callback)
    }
  }

  // Solicitar embarque
  requestBoarding(ticketId: string, callback?: (response: any) => void) {
    if (this.socket) {
      this.socket.emit('queue:boarding:request', { ticketId }, callback)
    }
  }

  // Escutar confirmação de embarque
  onBoardingConfirmed(callback: (data: { ticketId: string; message: string }) => void) {
    if (this.socket) {
      this.socket.on('queue:boarding:confirmed', callback)
    }
  }

  // Remover listeners
  removeAllListeners() {
    if (this.socket) {
      this.socket.removeAllListeners()
    }
  }

  getSocket(): Socket | null {
    return this.socket
  }
}

export const socketService = new SocketService()
export default socketService