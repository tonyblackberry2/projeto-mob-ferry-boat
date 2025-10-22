import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Inject, forwardRef } from '@nestjs/common';
import { QueueService } from './queue.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// Configura o Gateway para escutar na porta 3000 (padrão)
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3001', 'http://localhost:3002'],
    credentials: true,
  },
})
export class QueueGateway {
  @WebSocketServer()
  server: Server;

  constructor(
    @Inject(forwardRef(() => QueueService))
    private queueService: QueueService
  ) {}
  
  // Envia atualização de posição para um cliente específico
  sendPositionUpdate(ticketId: string, position: number) {
    this.server.to(ticketId).emit('queue:position', { ticketId, position });
    console.log(`[Socket] Emitindo posição ${position} para Ticket: ${ticketId}`);
  }

  // Envia notificação de chamada
  sendQueueCalled(ticketId: string, message: string) {
    this.server.to(ticketId).emit('queue:called', { ticketId, message });
    console.log(`[Socket] Chamando Ticket: ${ticketId} - ${message}`);
  }

  // Envia notificação de solicitação de embarque (para operadores)
  sendBoardingRequest(ticketId: string, message: string) {
    this.server.to('operators').emit('queue:boarding:request', { ticketId, message });
    console.log(`[Socket] Solicitação de embarque Ticket: ${ticketId} - ${message}`);
  }

  // Envia confirmação de embarque (para passageiro)
  sendBoardingConfirmed(ticketId: string, message: string) {
    this.server.to(ticketId).emit('queue:boarding:confirmed', { ticketId, message });
    console.log(`[Socket] Embarque confirmado Ticket: ${ticketId} - ${message}`);
  }

  // Emite atualização geral da fila para todos os usuários conectados
  async broadcastQueueUpdate() {
    try {
      // Obtém todas as entradas ativas na fila
      const activeQueues = await this.queueService.getAllActiveQueues();
      
      // Emite atualização para todos os clientes conectados
      this.server.emit('queue:update', {
        timestamp: new Date().toISOString(),
        totalWaiting: activeQueues.filter(q => q.status === 'waiting').length,
        message: 'Fila atualizada'
      });
      
      console.log(`[Socket] Broadcast de atualização da fila enviado para todos os clientes`);
    } catch (error) {
      console.error('[Socket] Erro ao fazer broadcast da fila:', error);
    }
  }

  // Entrar na fila
  @SubscribeMessage('queue:join')
  async handleJoinQueue(
    @MessageBody() data: { ticketId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { ticketId } = data;
      
      // Adiciona o socket à sala do ticketId
      client.join(ticketId);
      
      // Extrai userId do token (simplificado - em produção use JWT)
      const userId = client.handshake.auth?.userId || 'unknown';
      
      // Adiciona à fila
      const queueEntry = await this.queueService.joinQueue(ticketId, userId);
      
      // Envia confirmação
      client.emit('queue:join:ack', { 
        success: true, 
        ticketId,
        position: queueEntry.position,
        status: queueEntry.status
      });
      
      console.log(`[Socket] Ticket ${ticketId} entrou na fila na posição ${queueEntry.position}`);
      
    } catch (error) {
      console.error('[Socket] Erro ao entrar na fila:', error);
      client.emit('queue:join:ack', { 
        success: false, 
        error: error.message 
      });
    }
  }

  // Sair da fila
  @SubscribeMessage('queue:leave')
  async handleLeaveQueue(
    @MessageBody() data: { ticketId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { ticketId } = data;
      
      await this.queueService.leaveQueue(ticketId);
      
      // Remove da sala
      client.leave(ticketId);
      
      client.emit('queue:leave:ack', { success: true, ticketId });
      
      console.log(`[Socket] Ticket ${ticketId} saiu da fila`);
      
    } catch (error) {
      console.error('[Socket] Erro ao sair da fila:', error);
      client.emit('queue:leave:ack', { 
        success: false, 
        error: error.message 
      });
    }
  }

  // Obter status da fila
  @SubscribeMessage('queue:status')
  async handleGetStatus(
    @MessageBody() data: { ticketId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { ticketId } = data;
      
      const status = await this.queueService.getQueueStatus(ticketId);
      
      client.emit('queue:status:response', { 
        success: true, 
        ticketId,
        status 
      });
      
    } catch (error) {
      console.error('[Socket] Erro ao obter status:', error);
      client.emit('queue:status:response', { 
        success: false, 
        error: error.message 
      });
    }
  }

  // Passageiro solicita embarque
  @SubscribeMessage('queue:boarding:request')
  async handleBoardingRequest(
    @MessageBody() data: { ticketId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { ticketId } = data;
      
      const result = await this.queueService.requestBoarding(ticketId);
      
      client.emit('queue:boarding:request:ack', { 
        success: true, 
        ticketId,
        status: result?.status 
      });
      
    } catch (error) {
      console.error('[Socket] Erro ao solicitar embarque:', error);
      client.emit('queue:boarding:request:ack', { 
        success: false, 
        error: error.message 
      });
    }
  }

  // Operador confirma embarque
  @SubscribeMessage('queue:boarding:confirm')
  async handleBoardingConfirm(
    @MessageBody() data: { ticketId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const { ticketId } = data;
      const operatorId = client.handshake.auth?.userId || 'unknown';
      
      const result = await this.queueService.confirmBoarding(ticketId, operatorId);
      
      client.emit('queue:boarding:confirm:ack', { 
        success: true, 
        ticketId,
        status: result?.status 
      });
      
    } catch (error) {
      console.error('[Socket] Erro ao confirmar embarque:', error);
      client.emit('queue:boarding:confirm:ack', { 
        success: false, 
        error: error.message 
      });
    }
  }

  // Desconexão
  handleDisconnect(client: Socket) {
    console.log(`[Socket] Cliente desconectado: ${client.id}`);
    
    // Remove de todas as salas (exceto a própria)
    client.rooms.forEach(room => {
      if (room !== client.id) {
        console.log(`[Socket] Removendo cliente ${client.id} da sala ${room}`);
      }
    });
  }
}