/**
 * @file search-products-result.interface.ts
 * @description Standardized API Response Contract for Product Search
 *
 * Defines the structured JSON response returned by `GET /products/search`.
 * Ensures predictable data delivery for client-side pagination, hit rendering, and state management.
 */

import { ProductEsDocument } from '../products-indexing.service';

export interface SearchProductsResult {
  /**
   * Array of product documents retrieved from the Elasticsearch index.
   */
  products: ProductEsDocument[];

  /**
   * Total number of matching documents in Elasticsearch across all pages.
   */
  totalResults: number;

  /**
   * The current active page index (1-based).
   */
  currentPage: number;

  /**
   * Number of items returned on each page.
   */
  pageSize: number;

  /**
   * Total calculated pages available (`Math.ceil(totalResults / pageSize)`).
   */
  totalPages: number;
}
