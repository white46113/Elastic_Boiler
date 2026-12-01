/**
 * @file products.module.ts
 * @description Product Feature Module
 *
 * Encapsulates the Product domain into a single cohesive boundary.
 * Wires together:
 * - `ProductsController`: Exposes HTTP routes for product creation, retrieval, and search.
 * - `ProductsService`: Database persistence provider using Prisma.
 * - `ProductsIndexingService`: Elasticsearch index management, single/bulk indexing, and DB synchronization.
 * - `ProductsSearchService`: High-performance full-text and substring search query execution.
 *
 * Exports `ProductsService`, `ProductsIndexingService`, and `ProductsSearchService`
 * so other modules can consume product features if needed.
 */

import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ProductsIndexingService } from './products-indexing.service';
import { ProductsSearchService } from './products-search.service';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, ProductsIndexingService, ProductsSearchService],
  exports: [ProductsService, ProductsIndexingService, ProductsSearchService],
})
export class ProductsModule {}
