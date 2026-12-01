/**
 * @file prisma.service.ts
 * @description PostgreSQL Database Connection Manager (Prisma ORM)
 *
 * Extends the generated `PrismaClient` to integrate database lifecycle hooks directly
 * into the NestJS dependency injection lifecycle:
 * - `onModuleInit`: Automatically establishes the database connection pool upon application boot.
 * - `onModuleDestroy`: Gracefully disconnects all open database sockets when the application shuts down.
 *
 * This service is injected into repository/service classes (like `ProductsService`) to perform
 * type-safe SQL CRUD operations against PostgreSQL.
 */

import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  /**
   * Called immediately after the module has been initialized.
   * Establishes a persistent connection to the PostgreSQL database.
   */
  async onModuleInit() {
    await this.$connect();
  }

  /**
   * Called when the NestJS application is shutting down.
   * Ensures that active connections are closed gracefully without hanging database processes.
   */
  async onModuleDestroy() {
    await this.$disconnect();
  }
}
