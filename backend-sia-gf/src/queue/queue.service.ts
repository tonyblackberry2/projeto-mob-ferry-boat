import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { QueueGateway } from './queue.gateway';
import { Queue, QueueDocument } from './queue.schema';
import { BilhetesService } from '../bilhetes/bilhetes.service';

@Injectable()
export class QueueService {
  constructor(
    @InjectModel(Queue.name) private queueModel: Model<QueueDocument>,
    @Inject(forwardRef(() => QueueGateway))
    private queueGateway: QueueGateway,
    @Inject(forwardRef(() => BilhetesService))
    private bilhetesService: BilhetesService,
  ) {}

  // Entrar na fila
  async joinQueue(ticketId: string, userId: string): Promise<QueueDocument> {
    // Verifica se o bilhete existe e está ativo
    const bilhete = await this.bilhetesService.findByTicketIdAndStatus(ticketId, 'ativo');
    if (!bilhete) {
      throw new Error('Bilhete não encontrado ou não está ativo');
    }

    // Verifica se já está na fila
    const existingQueue = await this.queueModel.findOne({ 
      ticketId, 
      status: { $in: ['waiting', 'called'] } 
    });
    
    if (existingQueue) {
      return existingQueue;
    }

    // Cria nova entrada na fila
    const queueEntry = new this.queueModel({
      bilheteId: bilhete._id,
      userId: new Types.ObjectId(userId),
      ticketId,
      status: 'waiting',
      joinedAt: new Date(),
    });

    const savedEntry = await queueEntry.save();
    
    // Recalcula posições
    await this.recalculatePositions();
    
    return savedEntry;
  }

  // Sair da fila
  async leaveQueue(ticketId: string): Promise<void> {
    await this.queueModel.findOneAndUpdate(
      { ticketId, status: { $in: ['waiting', 'called'] } },
      { status: 'left' }
    );
    
    await this.recalculatePositions();
  }

  // Recalcula posições baseado na ordem de entrada
  async recalculatePositions(): Promise<void> {
    const waitingQueue = await this.queueModel
      .find({ status: 'waiting' })
      .sort({ joinedAt: 1 }) // Ordem de entrada
      .exec();

    // Atualiza posições
    for (let i = 0; i < waitingQueue.length; i++) {
      const newPosition = i + 1;
      if (waitingQueue[i].position !== newPosition) {
        await this.queueModel.findByIdAndUpdate(waitingQueue[i]._id, {
          position: newPosition
        });
        
        // Envia atualização via WebSocket
        this.queueGateway.sendPositionUpdate(waitingQueue[i].ticketId, newPosition);
      }
    }

    // Emite atualização geral da fila para todos os usuários
    this.queueGateway.broadcastQueueUpdate();
  }

  // Chamar próximo da fila (usado pelo operador)
  async callNext(): Promise<QueueDocument | null> {
    const nextInQueue = await this.queueModel
      .findOne({ status: 'waiting' })
      .sort({ position: 1 })
      .exec();

    if (nextInQueue) {
      nextInQueue.status = 'called';
      nextInQueue.calledAt = new Date();
      await nextInQueue.save();

      // Notifica o cliente
      this.queueGateway.sendQueueCalled(nextInQueue.ticketId, 'Sua vez chegou! Dirija-se ao scanner.');
      
      return nextInQueue;
    }

    return null;
  }

  // Marcar como atendido (usado quando o bilhete é validado)
  async markAsServed(ticketId: string, operatorId: string): Promise<void> {
    await this.queueModel.findOneAndUpdate(
      { ticketId },
      { 
        status: 'served',
        servedAt: new Date(),
        operatorId: new Types.ObjectId(operatorId)
      }
    );
  }

  // Obter posição atual na fila
  async getPosition(ticketId: string): Promise<number | null> {
    const queueEntry = await this.queueModel.findOne({ ticketId });
    return queueEntry ? queueEntry.position : null;
  }

  // Obter status da fila
  async getQueueStatus(ticketId: string): Promise<{ position: number; status: string; totalWaiting: number } | null> {
    const queueEntry = await this.queueModel.findOne({ ticketId });
    if (!queueEntry) return null;

    const totalWaiting = await this.queueModel.countDocuments({ status: 'waiting' });

    return {
      position: queueEntry.position,
      status: queueEntry.status,
      totalWaiting
    };
  }

  // Obter todas as entradas ativas na fila
  async getAllActiveQueues(): Promise<QueueDocument[]> {
    return this.queueModel
      .find({ status: { $in: ['waiting', 'called'] } })
      .sort({ position: 1 })
      .exec();
  }

  // Passageiro solicita embarque
  async requestBoarding(ticketId: string): Promise<QueueDocument | null> {
    const queueEntry = await this.queueModel.findOne({ 
      ticketId, 
      status: 'served' 
    });
    
    if (!queueEntry) {
      throw new Error('Ticket não encontrado ou não foi atendido ainda');
    }

    queueEntry.status = 'boarding';
    queueEntry.boardingRequestedAt = new Date();
    
    const updatedEntry = await queueEntry.save();
    
    // Notifica o operador
    this.queueGateway.sendBoardingRequest(ticketId, 'Passageiro solicitou embarque');
    
    return updatedEntry;
  }

  // Operador confirma embarque
  async confirmBoarding(ticketId: string, operatorId: string): Promise<QueueDocument | null> {
    const queueEntry = await this.queueModel.findOne({ 
      ticketId, 
      status: 'boarding' 
    });
    
    if (!queueEntry) {
      throw new Error('Ticket não encontrado ou não está aguardando embarque');
    }

    queueEntry.status = 'completed';
    queueEntry.boardingConfirmedAt = new Date();
    queueEntry.boardingOperatorId = new Types.ObjectId(operatorId);
    
    const updatedEntry = await queueEntry.save();
    
    // Notifica o passageiro
    this.queueGateway.sendBoardingConfirmed(ticketId, 'Embarque confirmado! Boa viagem!');
    
    // Recalcula posições para liberar a fila
    await this.recalculatePositions();
    
    return updatedEntry;
  }

  // Cron job para manter posições atualizadas
  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleCron() {
    const waitingCount = await this.queueModel.countDocuments({ status: 'waiting' });
    if (waitingCount > 0) {
      console.log(`[QueueService] Recalculando fila com ${waitingCount} pessoas aguardando.`);
      await this.recalculatePositions();
    }
  }
}