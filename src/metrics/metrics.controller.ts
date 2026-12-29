import { Controller, Get } from '@nestjs/common';
import { register } from '@prometheus-io/client';

@Controller('metrics')
export class MetricsController {
    @Get()
    async getMetrics() {
        return register.metrics();
    }
}