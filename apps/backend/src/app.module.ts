/**
 * @file app.module.ts
 * @description Root Application Module
 *
 * The AppModule serves as the central orchestration point of the NestJS dependency injection container.
 * It imports and wires together the system's foundational subsystems:
 * - ConfigModule: Loads global environment variables (.env files).
 * - PrismaModule: Manages the PostgreSQL connection and ORM client.
 * - ElasticsearchModule: Manages the Elasticsearch client and cluster connection.
 * - ProductsModule: Houses all Product domain business logic, controllers, and search services.
 */

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ElasticsearchModule } from './elasticsearch/elasticsearch.module';
import { ProductsModule } from './products/products.module';

@Module({
  imports: [
    // Global configuration service reading from root and local .env files
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../../.env', '.env'],
    }),
    // Global database persistence module (PostgreSQL via Prisma)
    PrismaModule,
    // Global search engine module (Elasticsearch)
    ElasticsearchModule,
    // Feature domain module for product management and search
    ProductsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
