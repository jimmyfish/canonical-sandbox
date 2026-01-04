import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { createSuccessResponse } from '@common/helpers/response.helper';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello() {
    return createSuccessResponse(this.appService.getHello());
  }

  @Get('health')
  getHealth() {
    return createSuccessResponse({
      status: 'ok',
      timestamp: new Date().toISOString(),
    });
  }
}
