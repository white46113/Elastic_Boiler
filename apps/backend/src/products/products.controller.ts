/**
 * @file products.controller.ts
 * @description Product REST API Controller
 *
 * Exposes endpoints for product administration, search, and Elasticsearch index management:
 * - `POST /products`: Creates a new product in PostgreSQL and indexes it into Elasticsearch.
 * - `GET /products/search`: Queries Elasticsearch for products matching a query string with pagination.
 * - `GET /products`: Lists all products from PostgreSQL.
 * - `GET /products/:id`: Fetches single product details by UUID.
 * - `POST /products/index/init`: Initializes or recreates the Elasticsearch index.
 * - `POST /products/index/sync`: Bulk-syncs all PostgreSQL records into Elasticsearch.
 * - `GET /products/index/mapping`: Returns the active Elasticsearch index mapping.
 * - `GET /products/index/count`: Returns the total indexed document count.
 */

import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsIndexingService } from './products-indexing.service';
import { ProductsSearchService } from './products-search.service';
import { CreateProductDto } from './dto/create-product.dto';
import { SearchProductsDto } from './dto/search-products.dto';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly indexingService: ProductsIndexingService,
    private readonly searchService: ProductsSearchService,
  ) {}

  /**
   * Creates a product in PostgreSQL and mirrors it to Elasticsearch.
   * @route POST /products
   * @param createProductDto - Validated product payload.
   * @returns The created database record.
   */
  @Post()
  async create(@Body() createProductDto: CreateProductDto) {
    // 1. Insert into PostgreSQL
    const created = await this.productsService.create(createProductDto);

    // 2. Asynchronously mirror into Elasticsearch
    await this.indexingService.indexProduct({
      id: created.id,
      name: created.name,
      description: created.description,
      category: created.category,
      brand: created.brand,
      price: Number(created.price),
      tags: created.tags,
      imageUrl: created.imageUrl,
      createdAt: created.createdAt.toISOString(),
    });

    return created;
  }

  /**
   * Searches products in Elasticsearch across name and description.
   *
   * Note: This route is defined BEFORE `@Get(':id')` to prevent NestJS
   * from interpreting the string 'search' as a UUID parameter.
   *
   * @route GET /products/search
   * @param searchDto - Query parameters (`q`, `page`, `limit`).
   * @returns Paginated product hits, totalResults, and page metadata.
   */
  @Get('search')
  search(@Query() searchDto: SearchProductsDto) {
    return this.searchService.search(searchDto);
  }

  /**
   * Retrieves all product records from PostgreSQL.
   * @route GET /products
   * @returns List of all products ordered by creation date descending.
   */
  @Get()
  findAll() {
    return this.productsService.findAll();
  }

  // --- Elasticsearch Index Management Endpoints ---

  /**
   * Initializes the `products` index in Elasticsearch with explicit schema mappings.
   * @route POST /products/index/init?recreate=true|false
   * @param recreate - When 'true', drops the existing index first.
   */
  @Post('index/init')
  initIndex(@Query('recreate') recreate?: string) {
    return this.indexingService.initializeIndex(recreate === 'true');
  }

  /**
   * Reads all products from PostgreSQL and bulk-indexes them into Elasticsearch.
   * @route POST /products/index/sync
   * @returns Summary of synced, indexed, and failed counts.
   */
  @Post('index/sync')
  syncIndex() {
    return this.indexingService.syncAllFromDatabase();
  }

  /**
   * Retrieves the current index mapping from Elasticsearch.
   * @route GET /products/index/mapping
   * @returns Applied Elasticsearch mapping definition.
   */
  @Get('index/mapping')
  getMapping() {
    return this.indexingService.getMapping();
  }

  /**
   * Retrieves the current count of indexed product documents.
   * @route GET /products/index/count
   * @returns Total document count in the index.
   */
  @Get('index/count')
  async getCount() {
    const count = await this.indexingService.getDocumentCount();
    return { index: 'products', documentCount: count };
  }

  /**
   * Retrieves a single product by its UUID.
   * Uses ParseUUIDPipe to validate that the provided route parameter is a valid UUIDv4.
   *
   * @route GET /products/:id
   * @param id - UUID string.
   * @returns The matching product record.
   */
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.productsService.findOne(id);
  }
}
