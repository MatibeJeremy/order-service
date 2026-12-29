import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import {MicroserviceOptions, Transport} from "@nestjs/microservices";
import {Logger, ValidationPipe} from "@nestjs/common";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.useLogger(new Logger(process.env.SERVICE_NAME || 'orders-sservice'));
  // enable validation globally
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  // Configure Kafka to work with this microservice
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.KAFKA,
    options: {
      client: {
        brokers: [process.env.KAFKA_BROKER || 'localhost:9092']
      },
      consumer: {
        groupId: `orders-service-consumer`
      }
    }
  })
  await app.startAllMicroservices();
  await app.listen(process.env.PORT ?? 3000);
  console.log(`${process.env.SERVICE_NAME} running on port ${process.env.PORT}`);

}
await bootstrap();
