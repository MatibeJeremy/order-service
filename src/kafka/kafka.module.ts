import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import {KafkaProducerService} from "./kafka-producer.service.js";

@Module({
    imports: [
        ClientsModule.register([
            {
                name: 'KAFKA_SERVICE',
                transport: Transport.KAFKA,
                options: {
                    client: {
                        retry:{retries: 15},
                        brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
                    },
                    consumer: {
                        allowAutoTopicCreation: true,
                        groupId: `orders-service-producer`,
                    },
                },
            },
        ]),
    ],
    exports: [ClientsModule, KafkaProducerService],
    providers: [KafkaProducerService],
})
export class KafkaModule {}