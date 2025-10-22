import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from './config/config.module';
import { ConfigService } from './config/config.service';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { BilhetesModule } from './bilhetes/bilhetes.module';
import { CheckinModule } from './checkin/checkin.module';
import { QueueModule } from './queue/queue.module';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        uri: config.mongoUri,
        // Outras opções podem ser adicionadas aqui (authSource, user, pass, etc.)
      }),
    }),
    UsersModule,
    AuthModule,
    BilhetesModule,
    CheckinModule,
    QueueModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
