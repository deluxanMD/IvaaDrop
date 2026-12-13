import type { Health } from '@ivaadrop/contracts';
import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check(): Health {
    return { status: 'ok' };
  }
}
