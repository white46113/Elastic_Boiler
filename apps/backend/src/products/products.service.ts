/**
 * @file products.service.ts
 * @description Product Persistence Service (PostgreSQL via Prisma ORM)
 *
 * Implements relational data operations for the Product entity:
 * - `create`: Inserts a new product record into PostgreSQL.
 * - `findAll`: Retrieves all products ordered by creation date descending.
 * - `findOne`: Retrieves a specific product by its UUID or throws an HTTP 404 NotFoundException.
 */

import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Creates a new product record in PostgreSQL.
   *
   * @param dto - Validated product fields from CreateProductDto.
   * @returns The newly created database record including generated UUID and timestamp.
   */
  async create(dto: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        category: dto.category,
        brand: dto.brand,
        price: dto.price,
        tags: dto.tags ?? [],
        imageUrl: dto.imageUrl,
      },
    });
  }

  /**
   * Retrieves all product records from PostgreSQL, sorted chronologically newest-first.
   *
   * @returns Array of product entities from the `products` table.
   */
  async findAll() {
    return this.prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Fetches a single product by its unique UUID.
   * Throws a 404 NotFoundException if no record matches the given ID.
   *
   * @param id - The UUID string of the target product.
   * @returns The matching product record.
   * @throws NotFoundException when ID does not exist in the database.
   */
  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException(`Product with ID "${id}" not found`);
    }

    return product;
  }
}
