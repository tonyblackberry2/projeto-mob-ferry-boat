import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module';
import { ConfigModule } from '../config/config.module';
import { ConfigService } from '../config/config.service';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './strategies/jwt.strategy'; // Criaremos este arquivo

@Module({
  imports: [
    UsersModule, // Necessário para acessar UsersService
    PassportModule,
    ConfigModule, 
    // Configuração Assíncrona do JWT para usar ConfigService
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.jwtSecret,
        signOptions: { 
          expiresIn: configService.jwtExpiresIn as any,
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy], // Adiciona a estratégia JWT
  exports: [AuthService, JwtModule], // Exporta para módulos que protegem rotas
})
export class AuthModule {}