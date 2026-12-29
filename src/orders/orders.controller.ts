import { Controller } from '@nestjs/common';
import { Ctx, KafkaContext, MessagePattern, Payload } from '@nestjs/microservices';
import { OrdersService } from './orders.service.js';
import {log} from "../logger.js";

@Controller()
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) { }

    @MessagePattern('order.created')
    async handleOrderCreated(@Payload() message: any) {
        log('OrdersController', 'Handling order.created event', { message });

        await this.ordersService.processNewOrder(message);
    }

    @MessagePattern('order.updated')
    async handlePaymentCompleted(@Payload() message: any, @Ctx() context: KafkaContext) {
        console.log('OrdersController', 'Handling payment.completed event', { message, context });
        log('OrdersController', 'Handling payment.completed event', { message });
        // update order after payment
        const orderId = message?.message?.orderId;

        if (!orderId) {
          console.error('order.updated is missing orderId', message);
          return;
        }

        if (message.status !== 'success' || !message.message.verified) {
          console.warn(`Payment not confirmed for order ${orderId}`);
          return;
        }
        
        log('Order id to complete....', orderId)
        await this.ordersService.markPaid(orderId)
    }
}
