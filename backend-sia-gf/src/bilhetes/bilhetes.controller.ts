import { Controller, Get, Post, Request, UseGuards, NotFoundException, Param } from '@nestjs/common';
import { BilhetesService } from './bilhetes.service';
import { QueueService } from '../queue/queue.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

// Este guard garante que o usuário está logado
@UseGuards(JwtAuthGuard)
@Controller('bilhetes') // Rota base: /api/bilhetes
export class BilhetesController {
  constructor(
    private bilhetesService: BilhetesService,
    private queueService: QueueService,
  ) {}

  @Get('current') // Rota final: GET /api/bilhetes/current
  async findCurrent(@Request() req: { user: { userId: string; email: string } }) {
    // O ID do usuário vem do token JWT (validado pelo Guard)
    const userId = req.user.userId;

    const bilhete = await this.bilhetesService.findCurrentByUserId(userId);

    if (!bilhete) {
      throw new NotFoundException('Nenhum bilhete ativo encontrado.');
    }

    return bilhete;
  }

  @Post('generate-ticket') // Rota final: POST /api/bilhetes/generate-ticket
  async generateTicket(@Request() req: { user: { userId: string; email: string } }) {
    const userId = req.user.userId;
    
    // Verifica se já existe um bilhete ativo para o usuário
    const existingTicket = await this.bilhetesService.findCurrentByUserId(userId);
    if (existingTicket) {
      return {
        message: 'Você já possui um bilhete ativo',
        ticketId: existingTicket.ticketId,
        status: existingTicket.status,
        dataValidade: existingTicket.dataValidade,
        dataEmissao: existingTicket.dataEmissao,
        tempoRestante: this.calculateTimeRemaining(existingTicket.dataValidade),
        qrCode: existingTicket.ticketId, // Para exibir como QR Code
      };
    }

    // Gera um novo bilhete
    const newTicket = await this.bilhetesService.createForUser(userId);
    
    return {
      message: 'Bilhete gerado com sucesso',
      ticketId: newTicket.ticketId,
      status: newTicket.status,
      dataValidade: newTicket.dataValidade,
      dataEmissao: newTicket.dataEmissao,
      tempoRestante: this.calculateTimeRemaining(newTicket.dataValidade),
      qrCode: newTicket.ticketId, // Para exibir como QR Code
      detalhes: {
        numeroSequencial: newTicket.ticketId.substring(0, 8).toUpperCase(),
        codigoVerificacao: newTicket.ticketId.substring(-4).toUpperCase(),
        tipo: 'Bilhete Digital',
        categoria: 'Passageiro',
      }
    };
  }

  @Get('queue-status/:ticketId') // Rota final: GET /api/bilhetes/queue-status/:ticketId
  async getQueueStatus(@Param('ticketId') ticketId: string) {
    const queueStatus = await this.queueService.getQueueStatus(ticketId);
    
    if (!queueStatus) {
      throw new NotFoundException('Ticket não encontrado na fila');
    }

    return {
      ticketId,
      ...queueStatus,
    };
  }

  private calculateTimeRemaining(dataValidade: Date): string {
    const now = new Date();
    const diffMs = dataValidade.getTime() - now.getTime();
    
    if (diffMs <= 0) return 'Expirado';
    
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m restantes`;
    } else {
      return `${minutes} minutos restantes`;
    }
  }
}