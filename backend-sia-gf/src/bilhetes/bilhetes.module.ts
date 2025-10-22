import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BilhetesService } from './bilhetes.service';
import { BilhetesController } from './bilhetes.controller';
import { Bilhete, BilheteSchema } from './bilhetes.schema';
import { AuthModule } from '../auth/auth.module'; // Importa para usar os Guards
import { QueueModule } from '../queue/queue.module'; // Importa para usar QueueService

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Bilhete.name, schema: BilheteSchema }]),
    AuthModule,
    forwardRef(() => QueueModule),
  ],
  controllers: [BilhetesController],
  providers: [BilhetesService],
  exports: [BilhetesService], // Exporta para o CheckinModule
})
export class BilhetesModule {}