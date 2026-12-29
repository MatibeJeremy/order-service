import {Inject, Injectable} from "@nestjs/common";
import {ClientKafka} from "@nestjs/microservices";

@Injectable()
export class KafkaProducerService {
  constructor(
    @Inject('KAFKA_SERVICE')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async emit(topic: string, message: any){
    return this.kafkaClient.emit(topic, message);
  }

  onModuleInit(){
      this.kafkaClient.connect();
  }
}