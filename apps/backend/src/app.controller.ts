/**
 * @file app.controller.ts
 * @description Root Application Controller
 *
 * Exposes top-level health and utility endpoints to verify that the backend API is live
 * and responding to HTTP requests.
 */

import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /**
   * Root welcome endpoint.
   * @route GET /
   * @returns Basic greeting message and timestamp.
   */
  @Get()
  getHello(): { message: string; timestamp: string } {
    return this.appService.getHello();
  }

  /**
   * Application health-check endpoint.
   * Used by container health-checks, load balancers, and monitoring tools.
   * @route GET /health
   * @returns Server health status, framework name, uptime in seconds, and current timestamp.
   */
  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}
