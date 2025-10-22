import { IsNotEmpty, IsString } from 'class-validator';

export class CheckinDto {
  @IsNotEmpty({ message: 'Ticket ID é obrigatório' })
  @IsString({ message: 'Ticket ID deve ser uma string' })
  ticketId: string;
}
