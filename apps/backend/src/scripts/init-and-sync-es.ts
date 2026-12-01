/**
 * @file init-and-sync-es.ts
 * @description Standalone CLI Script for Elasticsearch Re-indexation & Full Sync
 *
 * Can be executed directly from terminal via `pnpm --filter backend es:sync` or in CI pipelines.
 *
 * How it works:
 * 1. Bootstraps a headless NestJS application context (without opening an HTTP port).
 * 2. Retrieves `ProductsIndexingService` from the DI container.
 * 3. Drops and re-creates the `products` index with the explicit schema mapping.
 * 4. Queries all products from PostgreSQL via Prisma.
 * 5. Uses the Elasticsearch Bulk API to ingest all records in batch.
 * 6. Verifies and logs the final document count, then cleanly closes the application context.
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ProductsIndexingService } from '../products/products-indexing.service';

async function run() {
  console.log('🚀 Bootstrapping NestJS application context for Elasticsearch sync...');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['log', 'warn', 'error'],
  });

  try {
    const indexingService = app.get(ProductsIndexingService);

    console.log('\n1️⃣ Creating or verifying "products" Elasticsearch index...');
    // Passing true recreates the index with fresh mapping definitions
    const initResult = await indexingService.initializeIndex(true);
    console.log(`   Result: ${initResult.message}`);

    console.log('\n2️⃣ Syncing products from PostgreSQL to Elasticsearch...');
    const syncResult = await indexingService.syncAllFromDatabase();
    console.log(`   Total in DB: ${syncResult.totalDbProducts}`);
    console.log(`   Indexed:     ${syncResult.indexed}`);
    console.log(`   Failed:      ${syncResult.failed}`);

    const count = await indexingService.getDocumentCount();
    console.log(`\n🎉 Total documents in Elasticsearch "products" index: ${count}`);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  } finally {
    await app.close();
  }
}

run();
