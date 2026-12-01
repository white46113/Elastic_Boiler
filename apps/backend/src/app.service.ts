/**
 * @file app.service.ts
 * @description Root Application Service
 *
 * Provides business logic for the root controller, supplying greeting messages
 * and telemetry data (such as process uptime and timestamp) for health monitoring.
 */

import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  /**
   * Generates a basic welcome greeting with current ISO timestamp.
   */
  getHello(): { message: string; timestamp: string } {
    return {
      message: 'Hello from NestJS backend!',
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Gathers process-level telemetry to report system health.
   * @returns Health status object with process uptime in seconds.
   */
  getHealth() {
    return {
      status: 'ok',
      service: 'backend',
      framework: 'NestJS',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
}
