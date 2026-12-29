import { Module } from '@nestjs/common';
import {OrdersService} from "./orders.service.js";
import {OrdersController} from "./orders.controller.js";
import {KafkaModule} from "../kafka/kafka.module.js";
import {MetricsModule} from "../metrics/metrics.module.js";

@Module({
    controllers: [OrdersController],
    providers: [OrdersService],
    imports: [KafkaModule, MetricsModule],
})
export class OrdersModule {}