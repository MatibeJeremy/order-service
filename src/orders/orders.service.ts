import { Injectable, Logger } from '@nestjs/common';
import { KafkaProducerService } from '../kafka/kafka-producer.service.js';
import { log } from '../logger.js';
import { MetricsService } from '../metrics/metrics.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class OrdersService {
  constructor(
    private readonly kafkaProducer: KafkaProducerService,
    private readonly metrics: MetricsService,
    private readonly prisma: PrismaService,
  ) {}

  async processNewOrder(dto: any) {
    const end = this.metrics.processingTimeHistogram.startTimer();
    log('OrdersService', 'Processing new order', { order: dto });

    if (!dto?.customerId || !Array.isArray(dto.items)) {
      log(`Invalid order payload: ${JSON.stringify(dto)}`, 'OrdersService Failed to process order');
      end();
      throw new Error('Invalid order payload');
    }

    let order;
    try {
      order = await this.prisma.order.create({
        data: {
          customerId: dto.customerId,
          total: dto.total,
          items: {
            create: dto.items.map((i: any) => ({
              productId: i.productId,
              quantity: i.quantity,
              unitPrice: i.unitPrice,
            })),
          },
        },
        include: { items: true },
      });
      this.metrics.orderProcessedCounter.inc();
    } catch (err) {
      log(`Failed to save order: ${(err as Error).message}`, 'OrdersService Failed to process order');
      throw err;
    } finally {
      end();
    }

    log('OrdersService', 'Order saved, publishing event...', {
      orderId: order.id,
    });

    this.kafkaProducer.emit('order.verified', {
      orderId: order.id,
      userId: order.customerId,
      amount: Number(order.total),
      verified: true,
    });

    return order;
  }

  findOne(id: string) {
    return this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
  }

  markPaid(id: string) {
    return this.prisma.order.update({
      where: { id },
      data: { status: 'PAID' },
    });
  }
}
