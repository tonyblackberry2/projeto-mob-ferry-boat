import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { Bilhete, BilheteDocument } from './bilhetes.schema';

@Injectable()
export class BilhetesService {
  constructor(
    @InjectModel(Bilhete.name) private bilheteModel: Model<BilheteDocument>,
  ) {}

  // Usado pelo PassengerScreen
  async findCurrentByUserId(userId: string): Promise<BilheteDocument | null> {
    // Busca o bilhete mais recente e ATIVO para este usuário
    return this.bilheteModel
      .findOne({ 
        userId: new Types.ObjectId(userId), 
        status: 'ativo',
        dataValidade: { $gte: new Date() } // Não expirado
      })
      .sort({ dataEmissao: -1 }) // Mais recente primeiro
      .exec();
  }

  // Usado pelo CheckinService para buscar bilhetes por ticketId e status
  async findByTicketIdAndStatus(ticketId: string, status: 'ativo' | 'usado' | 'expirado'): Promise<BilheteDocument | null> {
    return this.bilheteModel
      .findOne({ ticketId, status })
      .exec();
  }

  // Usado pelo CheckinService
  async updateStatus(ticketId: string, status: 'usado' | 'expirado', operatorId?: string): Promise<BilheteDocument | null> {
    const update: any = { status };
    
    // Só adiciona checkinAt se estiver marcando como 'usado'
    if (status === 'usado') {
      update.checkinAt = new Date();
    }
    
    if (operatorId) {
      update.operatorId = new Types.ObjectId(operatorId);
    }

    return this.bilheteModel
        .findOneAndUpdate({ ticketId }, { $set: update }, { new: true })
        .exec();
  }

  // Cria um novo bilhete para o usuário
  async createForUser(userId: string): Promise<BilheteDocument> {
    const ticketId = uuidv4();
    const now = new Date();
    const dataValidade = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 horas

    const bilhete = new this.bilheteModel({
      ticketId,
      userId: new Types.ObjectId(userId),
      status: 'ativo',
      dataEmissao: now,
      dataValidade,
    });

    return bilhete.save();
  }

  // Busca bilhete por ticketId com detalhes do usuário
  async findByTicketIdWithUser(ticketId: string): Promise<BilheteDocument | null> {
    return this.bilheteModel
      .findOne({ ticketId })
      .populate('userId', 'fullName email birthDate')
      .populate('operatorId', 'fullName email')
      .exec();
  }
}