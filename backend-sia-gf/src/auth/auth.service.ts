import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Types } from 'mongoose';
import { UsersService } from '../users/users.service';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // 1. Valida se o usuário existe e a senha está correta
  async validateUser(email: string, pass: string): Promise<UserDocument | null> {
    console.log(`[AUTH] Tentativa de login para: ${email}`);
    
    const user = await this.usersService.findByEmail(email);
    console.log(`[AUTH] Usuário encontrado: ${!!user}`);

    if (user && (await bcrypt.compare(pass, user.password))) {
      console.log(`[AUTH] Senha válida para: ${email}`);
      // Remove a senha antes de retornar
      const { password, ...result } = user.toObject(); 
      return result as UserDocument;
    }
    
    console.log(`[AUTH] Login falhou para: ${email}`);
    return null;
  }

  // 2. Cria o token JWT e retorna o payload
  async login(user: UserDocument) {
    // CORREÇÃO: O Mongoose armazena o _id como um objeto Types.ObjectId.
    // Garantimos que o TS saiba disso com 'as Types.ObjectId'
    const userId = (user._id as Types.ObjectId).toString();
    
    // Payload que será assinado no token
    const payload = { 
      email: user.email, 
      sub: userId, 
    };
    
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: userId,
        email: user.email,
        fullName: user.fullName,
      },
    };
  }
}