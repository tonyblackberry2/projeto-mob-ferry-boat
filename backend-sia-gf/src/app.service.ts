import { Injectable, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users/users.service';

@Injectable()
// OnModuleInit é o hook que garante que o código rode após a inicialização do Mongoose
export class AppService implements OnModuleInit { 
  constructor(private usersService: UsersService) {}

  async onModuleInit() {
    await this.createInitialUsers();
  }

  // Função que cria usuários iniciais (se não existirem)
  private async createInitialUsers() {
    const passengerEmail = 'passageiro@teste.com';
    const operatorEmail = 'scanner@teste.com';
    const initialPassword = '123456';

    console.log('[SEED] Iniciando criação de usuários de teste...');

    const [passengerExists, operatorExists] = await Promise.all([
      this.usersService.findByEmail(passengerEmail),
      this.usersService.findByEmail(operatorEmail),
    ]);

    console.log(`[SEED] Passageiro existe: ${!!passengerExists}`);
    console.log(`[SEED] Operador existe: ${!!operatorExists}`);

    // Hashing da senha inicial (o custo de 10 é comum para desenvolvimento)
    const hashedPassword = await bcrypt.hash(initialPassword, 10); 

    if (!passengerExists) {
      await this.usersService.createInitialUser({
        email: passengerEmail,
        password: hashedPassword,
        fullName: 'Passageiro Teste',
        birthDate: '1990-01-01',
        vehicleInfo: {
          model: 'Honda Civic',
          color: 'Branco',
          driverName: 'João Silva',
          licensePlate: 'ABC-1234',
        },
      });
      console.log(`[SEED OK] Usuário Passageiro criado: ${passengerEmail}`);
    } else {
      console.log(`[SEED] Usuário Passageiro já existe: ${passengerEmail}`);
    }

    if (!operatorExists) {
      await this.usersService.createInitialUser({
        email: operatorEmail,
        password: hashedPassword,
        fullName: 'Operador Scanner',
        birthDate: '1990-01-01',
        vehicleInfo: {
          model: 'Toyota Corolla',
          color: 'Prata',
          driverName: 'Maria Santos',
          licensePlate: 'XYZ-5678',
        },
      });
      console.log(`[SEED OK] Usuário Operador criado: ${operatorEmail}`);
    } else {
      console.log(`[SEED] Usuário Operador já existe: ${operatorEmail}`);
    }

    console.log('[SEED] Processo de seeding concluído.');
  }

  getHello(): string {
    return 'Bem-vindo ao Backend SIA-GF!';
  }
}