import { Module } from '@nestjs/common';
import { CheckinService } from './checkin.service';
import { CheckinController } from './checkin.controller';
import { BilhetesModule } from '../bilhetes/bilhetes.module';
import { AuthModule } from '../auth/auth.module';
import { QueueModule } from '../queue/queue.module';

@Module({
  imports: [BilhetesModule, AuthModule, QueueModule],
  controllers: [CheckinController],
  providers: [CheckinService],
})
export class CheckinModule {}