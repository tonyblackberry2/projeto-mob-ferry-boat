import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { QueueService } from './queue.service';
import { QueueGateway } from './queue.gateway';
import { ScheduleModule } from '@nestjs/schedule';
import { Queue, QueueSchema } from './queue.schema';
import { BilhetesModule } from '../bilhetes/bilhetes.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    MongooseModule.forFeature([{ name: Queue.name, schema: QueueSchema }]),
    forwardRef(() => BilhetesModule),
  ],
  providers: [QueueService, QueueGateway],
  exports: [QueueGateway, QueueService],
})
export class QueueModule {}