import { Injectable } from '@nestjs/common';
import { collectDefaultMetrics, Counter, Histogram } from '@prometheus-io/client';

@Injectable()
export class MetricsService {
    public orderProcessedCounter: Counter;
    public processingTimeHistogram: Histogram;

    constructor() {
        collectDefaultMetrics();

        this.orderProcessedCounter = new Counter({
            name: 'orders_processed_total',
            help: 'Total number of processed orders',
        });

        this.processingTimeHistogram = new Histogram({
            name: 'order_processing_duration_seconds',
            help: 'Order processing duration in seconds',
            buckets: [0.1, 0.5, 1, 2, 5],
        });
    }
}