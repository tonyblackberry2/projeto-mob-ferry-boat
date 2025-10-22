import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type QueueDocument = Queue & Document;

@Schema({ timestamps: true })
export class Queue {
  // Referência ao bilhete
  @Prop({ type: Types.ObjectId, ref: 'Bilhete', required: true, unique: true })
  bilheteId: Types.ObjectId;

  // Referência ao usuário
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  // Ticket ID para identificação rápida
  @Prop({ required: true, unique: true })
  ticketId: string;

  // Posição na fila (calculada dinamicamente)
  @Prop({ default: 0 })
  position: number;

  // Status da fila
  @Prop({ 
    type: String, 
    enum: ['waiting', 'called', 'served', 'boarding', 'completed', 'left'], 
    default: 'waiting' 
  })
  status: 'waiting' | 'called' | 'served' | 'boarding' | 'completed' | 'left';

  // Timestamp de entrada na fila
  @Prop({ default: Date.now })
  joinedAt: Date;

  // Timestamp de quando foi chamado
  @Prop()
  calledAt: Date;

  // Timestamp de quando foi atendido
  @Prop()
  servedAt: Date;

  // Referência ao operador que atendeu
  @Prop({ type: Types.ObjectId, ref: 'User' })
  operatorId: Types.ObjectId;

  // Timestamp de quando iniciou o embarque (passageiro solicitou)
  @Prop()
  boardingRequestedAt: Date;

  // Timestamp de quando o embarque foi confirmado pelo operador
  @Prop()
  boardingConfirmedAt: Date;

  // Referência ao operador que confirmou o embarque
  @Prop({ type: Types.ObjectId, ref: 'User' })
  boardingOperatorId: Types.ObjectId;
}

export const QueueSchema = SchemaFactory.createForClass(Queue);

// Índices para performance
QueueSchema.index({ status: 1, joinedAt: 1 });
QueueSchema.index({ userId: 1 });
