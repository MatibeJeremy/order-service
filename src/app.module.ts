import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { KafkaModule } from './kafka/kafka.module.js';
import {ConfigModule} from "@nestjs/config";
import {OrdersModule} from "./orders/oders.module.js";
import {HealthModule} from "./health/health.module.js";
import { PrismaModule } from './prisma/prisma.module.js';


@Module({
  imports: [
    KafkaModule,
    HealthModule,
    OrdersModule,
    PrismaModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
