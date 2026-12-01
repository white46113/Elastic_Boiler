/**
 * @file create-product.dto.ts
 * @description Data Transfer Object (DTO) for Product Creation
 *
 * Validates the JSON payload sent to `POST /products`.
 * Utilizes `class-validator` and `class-transformer` decorators to enforce:
 * - String bounds and non-empty checks on titles, categories, and brands.
 * - Positive numerical validation on currency prices.
 * - Array validation for product tags.
 * - Optional image URL validation.
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsPositive,
  IsArray,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  /**
   * The display title of the product.
   * Required, maximum 255 characters.
   * @example "ApexTech Prime 100 Plus"
   */
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  /**
   * Detailed textual description or specifications.
   * Optional, stored as PostgreSQL TEXT.
   * @example "High-performance smartphone with 6.1-inch 120Hz display..."
   */
  @IsOptional()
  @IsString()
  description?: string;

  /**
   * High-level product category classification.
   * Required, maximum 100 characters.
   * @example "smartphones"
   */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  category: string;

  /**
   * Manufacturer or brand name.
   * Required, maximum 100 characters.
   * @example "ApexTech"
   */
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  brand: string;

  /**
   * Retail price of the product.
   * Must be a positive number with at most 2 decimal places.
   * Automatically coerced from string inputs via `@Type(() => Number)`.
   * @example 499.99
   */
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Type(() => Number)
  price: number;

  /**
   * Categorical search tags or attribute keywords.
   * Optional string array.
   * @example ["5g", "amoled", "flagship"]
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  /**
   * Direct URL to product photo.
   * Optional string path.
   * @example "https://images.unsplash.com/photo-1598327105666-5b89351aff97"
   */
  @IsOptional()
  @IsString()
  imageUrl?: string;
}
