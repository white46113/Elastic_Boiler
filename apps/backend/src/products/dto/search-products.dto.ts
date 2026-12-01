/**
 * @file search-products.dto.ts
 * @description Data Transfer Object (DTO) for Product Search Query Parameters
 *
 * Validates and transforms URL query parameters for `GET /products/search`:
 * - `q`: Search keyword. Automatically trimmed; empty strings are treated as undefined.
 * - `page`: Page index (1-based). Enforces minimum value of 1. Defaults to 1.
 * - `limit`: Number of results per page. Minimum 1, maximum 100 (guards against deep pagination memory spikes). Defaults to 10.
 */

import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class SearchProductsDto {
  /**
   * Free-text search query matching against product name and description.
   * Automatically trimmed of surrounding whitespace.
   * If omitted or whitespace-only, the service falls back to `match_all: {}`.
   * @example "wireless headphones"
   */
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  q?: string;

  /**
   * Target page number for offset pagination.
   * Coerced to an integer. Minimum: 1. Default: 1.
   * @example 2
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  /**
   * Number of items to return per page.
   * Coerced to an integer. Bounds: 1 to 100. Default: 10.
   * @example 20
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}
