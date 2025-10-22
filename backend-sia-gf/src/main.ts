import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as dotenv from 'dotenv';

// Carrega o .env
dotenv.config();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilita CORS para requisições dos frontends
  app.enableCors({
    origin: ['http://localhost:3001', 'http://localhost:3002'], // Permite os dois frontends
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Habilita validação global usando DTOs
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // remove campos extras do body
    forbidNonWhitelisted: true, // retorna erro se houver campos extras
    transform: true, // transforma body para instância do DTO
  }));

  // Porta do .env ou padrão 3000
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Servidor rodando em http://localhost:${process.env.PORT ?? 3000}`);
}
bootstrap();
