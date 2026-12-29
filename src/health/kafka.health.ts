import { Injectable } from '@nestjs/common';
import {
    HealthIndicatorResult,
    HealthIndicatorService,
} from '@nestjs/terminus';
import { Kafka, logLevel } from 'kafkajs';

@Injectable()
export class KafkaHealthIndicator {
    private readonly kafka = new Kafka({
        clientId: 'health-check',
        brokers: [process.env.KAFKA_BROKER ?? 'localhost:9092'],
        logLevel: logLevel.NOTHING,
        connectionTimeout: 3000,
        retry: { retries: 1 },
    });

    constructor(
        private readonly healthIndicatorService: HealthIndicatorService,
    ) {}

    async isHealthy(key: string): Promise<HealthIndicatorResult> {
        const indicator = this.healthIndicatorService.check(key);
        const admin = this.kafka.admin();

        try {
            await admin.connect();
            await admin.listTopics();
            return indicator.up();
        } catch (e) {
            return indicator.down({ message: (e as Error).message });
        } finally {
            await admin.disconnect().catch(() => undefined);
        }
    }
}