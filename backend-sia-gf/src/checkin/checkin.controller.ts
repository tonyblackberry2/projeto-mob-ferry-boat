import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { CheckinService } from './checkin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CheckinDto } from './dto/checkin.dto';

// Este guard garante que o usuário está logado
@UseGuards(JwtAuthGuard) 
@Controller('checkin') // Rota base: /api/checkin
export class CheckinController {
  constructor(private checkinService: CheckinService) {}

  @Post('validate') // Rota final: POST /api/checkin/validate
  async validate(
    @Body() checkinDto: CheckinDto, 
    @Request() req: { user: { userId: string } }
  ) {
    // O ID do operador vem do token JWT
    const operatorId = req.user.userId;

    // O ticketId é lido pelo scanner no mobile
    const { ticketId } = checkinDto; 

    return this.checkinService.validateTicket(ticketId, operatorId);
  }
}