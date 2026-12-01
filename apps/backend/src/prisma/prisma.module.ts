/**
 * @file prisma.module.ts
 * @description Global Prisma Database Module
 *
 * Decorating with `@Global()` ensures that `PrismaService` is instantiated once and made
 * available across all feature modules (such as `ProductsModule`) without needing to explicitly
 * re-import `PrismaModule` in each one.
 */

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService], // Exported so any module can inject PrismaService
})
export class PrismaModule {}
