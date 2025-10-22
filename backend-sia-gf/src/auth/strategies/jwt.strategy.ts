import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '../../config/config.service';

// Interface do payload que está no token
export interface JwtPayload {
  email: string;
  sub: string; // userId
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Extrai do header Authorization: Bearer <token>
      ignoreExpiration: false,
      secretOrKey: configService.jwtSecret,
    });
  }

  // O NestJS executa esta função após validar o token e injeta o resultado no Request
  async validate(payload: JwtPayload) {
    return { 
        userId: payload.sub, 
        email: payload.email
    };
  }
}