/**
 * @file products-indexing.service.ts
 * @description Product Indexing & Sync Service for Elasticsearch
 *
 * Coordinates data ingestion and synchronization between PostgreSQL and Elasticsearch:
 * 1. Index Lifecycle (`initializeIndex`): Checks existence, optionally recreates, and applies
 *    the strict mapping schema (`PRODUCT_INDEX_MAPPING`).
 * 2. Single Document Indexing (`indexProduct`): Pushes newly created products directly to Elasticsearch.
 * 3. Bulk Indexing (`bulkIndex`): Uses the high-throughput Elasticsearch Bulk API (`client.bulk()`)
 *    with immediate refresh and error reporting.
 * 4. Full DB-to-ES Synchronization (`syncAllFromDatabase`): Pulls all products from PostgreSQL via Prisma
 *    and bulk-indexes them into Elasticsearch to maintain data parity.
 */

import { Injectable, Logger } from '@nestjs/common';
import { ElasticsearchService } from '../elasticsearch/elasticsearch.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  PRODUCT_INDEX,
  PRODUCT_INDEX_MAPPING,
} from './constants/product-index.constant';

/**
 * Shape of the document stored in the Elasticsearch `products` index.
 */
export interface ProductEsDocument {
  id: string;
  name: string;
  description: string | null;
  category: string;
  brand: string;
  price: number;
  tags: string[];
  imageUrl?: string | null;
  createdAt: string;
}

@Injectable()
export class ProductsIndexingService {
  private readonly logger = new Logger(ProductsIndexingService.name);

  constructor(
    private readonly esService: ElasticsearchService,
    private readonly prisma: PrismaService,
  ) { }

  /**
   * Initializes the `products` index with explicit mappings if it does not already exist.
   *
   * How it works:
   * 1. Calls `indices.exists` to check if `products` already exists in the cluster.
   * 2. If it exists and `recreate = true`, deletes the old index to prepare for a clean rebuild.
   * 3. If it does not exist (or was deleted), calls `indices.create` with the explicit mapping
   *    and shard settings from `PRODUCT_INDEX_MAPPING`.
   *
   * @param recreate - When true, forces deletion and re-creation of the index.
   * @returns Object indicating success status and informative message.
   */
  async initializeIndex(recreate = false): Promise<{ success: boolean; message: string }> {
    try {
      const exists = await this.esService.client.indices.exists({
        index: PRODUCT_INDEX,
      });

      if (exists && recreate) {
        this.logger.warn(`Index "${PRODUCT_INDEX}" exists. Deleting for recreation...`);
        await this.esService.client.indices.delete({ index: PRODUCT_INDEX });
      } else if (exists) {
        this.logger.log(`Index "${PRODUCT_INDEX}" already exists.`);
        return {
          success: true,
          message: `Index "${PRODUCT_INDEX}" already exists.`,
        };
      }

      await this.esService.client.indices.create({
        index: PRODUCT_INDEX,
        body: PRODUCT_INDEX_MAPPING as any,
      });

      this.logger.log(`Index "${PRODUCT_INDEX}" created with explicit mapping.`);
      return {
        success: true,
        message: `Index "${PRODUCT_INDEX}" created with explicit mapping.`,
      };
    } catch (error: any) {
      this.logger.error(`Failed to initialize index: ${error?.message || error}`);
      return {
        success: false,
        message: `Failed to initialize index: ${error?.message || error}`,
      };
    }
  }

  /**
   * Indexes a single product document into Elasticsearch.
   *
   * How it works:
   * Calls `client.index` with the product ID as `_id` so that repeated indexing
   * updates the existing document rather than creating duplicates.
   *
   * @param product - The product document to index.
   * @returns boolean indicating success or failure.
   */
  async indexProduct(product: ProductEsDocument): Promise<boolean> {
    try {
      await this.esService.client.index({
        index: PRODUCT_INDEX,
        id: product.id,
        document: product,
      });
      return true;
    } catch (error: any) {
      this.logger.error(
        `Failed to index product ${product.id}: ${error?.message || error}`,
      );
      return false;
    }
  }

  /**
   * Bulk indexes multiple product documents into Elasticsearch.
   *
   * How it works:
   * 1. Formats the array into alternating index action and document payloads required by the ES Bulk API:
   *    `[{ index: { _index: 'products', _id: doc.id } }, doc, ...]`
   * 2. Sets `refresh: true` so the indexed documents are immediately searchable.
   * 3. Inspects `response.errors` to identify and report any individual document failures.
   *
   * @param products - Array of product documents.
   * @returns Counts of indexed and failed documents.
   */
  async bulkIndex(
    products: ProductEsDocument[],
  ): Promise<{ indexed: number; failed: number; errors?: any[] }> {
    if (!products.length) {
      return { indexed: 0, failed: 0 };
    }

    try {
      const operations = products.flatMap((doc) => [
        { index: { _index: PRODUCT_INDEX, _id: doc.id } },
        doc,
      ]);

      const response = await this.esService.client.bulk({
        refresh: true,
        operations,
      });

      if (response.errors) {
        const errorItems = response.items.filter((item: any) => item.index?.error);
        const failedCount = errorItems.length;
        const indexedCount = products.length - failedCount;

        this.logger.warn(
          `Bulk indexing completed with ${failedCount} errors out of ${products.length} products.`,
        );

        return {
          indexed: indexedCount,
          failed: failedCount,
          errors: errorItems.slice(0, 5),
        };
      }

      this.logger.log(`Successfully bulk-indexed ${products.length} products.`);
      return { indexed: products.length, failed: 0 };
    } catch (error: any) {
      this.logger.error(`Bulk index error: ${error?.message || error}`);
      return { indexed: 0, failed: products.length, errors: [error?.message || error] };
    }
  }

  /**
   * Synchronizes all products from PostgreSQL into Elasticsearch.
   *
   * How it works:
   * 1. Verifies the index exists (initializes if missing).
   * 2. Queries all product records from PostgreSQL via `PrismaService`.
   * 3. Maps database entities to `ProductEsDocument` formatting (converts Decimal to Number, ISO dates).
   * 4. Executes `bulkIndex` to ingest all documents.
   *
   * @returns Summary of total DB records found, indexed count, and failed count.
   */
  async syncAllFromDatabase(): Promise<{
    totalDbProducts: number;
    indexed: number;
    failed: number;
  }> {
    // 1. Ensure index exists
    await this.initializeIndex(false);

    // 2. Fetch products from PostgreSQL
    const dbProducts = await this.prisma.product.findMany();
    this.logger.log(`Found ${dbProducts.length} products in database for syncing.`);

    if (!dbProducts.length) {
      return { totalDbProducts: 0, indexed: 0, failed: 0 };
    }

    // 3. Format documents
    const documents: ProductEsDocument[] = dbProducts.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      category: p.category,
      brand: p.brand,
      price: Number(p.price),
      tags: p.tags,
      imageUrl: p.imageUrl,
      createdAt: p.createdAt.toISOString(),
    }));

    // 4. Bulk index
    const result = await this.bulkIndex(documents);

    return {
      totalDbProducts: dbProducts.length,
      indexed: result.indexed,
      failed: result.failed,
    };
  }

  /**
   * Retrieves the current index mapping schema from Elasticsearch.
   * Useful for inspecting applied types and verifying field analyzers.
   */
  async getMapping() {
    return this.esService.client.indices.getMapping({ index: PRODUCT_INDEX });
  }

  /**
   * Retrieves the total count of documents currently indexed in `products`.
   */
  async getDocumentCount(): Promise<number> {
    const res = await this.esService.client.count({ index: PRODUCT_INDEX });
    return res.count;
  }
}
