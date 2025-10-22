import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { BilhetesService } from '../bilhetes/bilhetes.service';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class CheckinService {
  constructor(
    private bilhetesService: BilhetesService,
    private queueService: QueueService,
  ) {}

  async validateTicket(ticketId: string, operatorId: string) {
    // 1. PRIMEIRO: Tenta encontrar um bilhete ATIVO (cenário de sucesso)
    const bilheteAtivo = await this.bilhetesService.findByTicketIdAndStatus(ticketId, 'ativo');
    
    if (bilheteAtivo) {
      // 🎉 SUCESSO: Bilhete ativo encontrado pela primeira vez!
      
      // Verifica se não está expirado
      if (bilheteAtivo.dataValidade < new Date()) {
        await this.bilhetesService.updateStatus(ticketId, 'expirado', operatorId);
        throw new BadRequestException('Bilhete expirado.');
      }
      
      // Marca como usado e registra o timestamp do check-in
      const bilheteUsado = await this.bilhetesService.updateStatus(ticketId, 'usado', operatorId);
      
      if (!bilheteUsado) {
        throw new BadRequestException('Erro ao atualizar status do bilhete.');
      }
      
      // Busca informações detalhadas do bilhete com dados do usuário
      const bilheteDetalhado = await this.bilhetesService.findByTicketIdWithUser(ticketId);
      
      // Marca como atendido na fila
      await this.queueService.markAsServed(ticketId, operatorId);
      
      return { 
        success: true, 
        message: 'Acesso liberado. Bilhete validado com sucesso.',
        ticketId: bilheteUsado.ticketId,
        checkinAt: bilheteUsado.checkinAt,
        operatorId: bilheteUsado.operatorId,
        detalhes: {
          passageiro: bilheteDetalhado?.userId ? {
            nome: (bilheteDetalhado.userId as any).fullName,
            email: (bilheteDetalhado.userId as any).email,
            dataNascimento: (bilheteDetalhado.userId as any).birthDate,
          } : null,
          bilhete: {
            numeroSequencial: bilheteUsado.ticketId.substring(0, 8).toUpperCase(),
            codigoVerificacao: bilheteUsado.ticketId.substring(-4).toUpperCase(),
            dataEmissao: bilheteUsado.dataEmissao,
            dataValidade: bilheteUsado.dataValidade,
            tipo: 'Bilhete Digital',
            categoria: 'Passageiro',
          },
          operador: bilheteDetalhado?.operatorId ? {
            nome: (bilheteDetalhado.operatorId as any).fullName,
            email: (bilheteDetalhado.operatorId as any).email,
          } : null,
        }
      };
    }
    
    // 2. SEGUNDO: Verifica se o bilhete já foi usado (cenário de erro)
    const bilheteUsado = await this.bilhetesService.findByTicketIdAndStatus(ticketId, 'usado');
    
    if (bilheteUsado) {
      // 🛑 ERRO: Bilhete já foi usado!
      throw new BadRequestException(
        `Bilhete já usado. Primeiro uso em: ${bilheteUsado.checkinAt?.toLocaleString('pt-BR') || 'Data não disponível'}`
      );
    }
    
    // 3. TERCEIRO: Verifica se o bilhete está expirado
    const bilheteExpirado = await this.bilhetesService.findByTicketIdAndStatus(ticketId, 'expirado');
    
    if (bilheteExpirado) {
      throw new BadRequestException('Bilhete expirado.');
    }
    
    // 4. QUARTO: Bilhete não existe
    throw new NotFoundException('Bilhete não encontrado. Código inválido.');
  }
}