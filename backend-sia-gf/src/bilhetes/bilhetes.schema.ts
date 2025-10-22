import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BilheteDocument = Bilhete & Document;

@Schema({ timestamps: true })
export class Bilhete {
  // Referência ao usuário que possui o bilhete
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  // O QR Code será o ID do bilhete (ou um hash dele)
  @Prop({ type: String, unique: true, default: () => new Types.ObjectId().toHexString() })
  ticketId: string;

  @Prop({ type: Date, default: Date.now })
  dataEmissao: Date;

  @Prop({ type: Date, required: true })
  dataValidade: Date; // Quando o bilhete expira

  @Prop({ type: String, enum: ['ativo', 'usado', 'expirado'], default: 'ativo' })
  status: 'ativo' | 'usado' | 'expirado';

  // Se 'usado', registra a data e operador do check-in
  @Prop()
  checkinAt: Date;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  operatorId: Types.ObjectId;
}

export const BilheteSchema = SchemaFactory.createForClass(Bilhete);