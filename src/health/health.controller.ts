import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import {KafkaHealthIndicator} from "./kafka.health.js";

@Controller('health')
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private kafkaHealth: KafkaHealthIndicator
        ) {}

    @Get()
    @HealthCheck()
    check() {
        return this.health.check([
            async () => this.kafkaHealth.isHealthy('kafka'),
        ]);
    }

}