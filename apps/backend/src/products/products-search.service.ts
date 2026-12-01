/**
 * @file products-search.service.ts
 * @description Product Search Service (Elasticsearch)
 *
 * Implements high-performance product searching using Elasticsearch:
 * - Substring / "Contains" Querying: Converts query tokens into wildcards (`*token*`) via `query_string`
 *   to match any occurrence inside words (e.g., "apex" matches "ApexTech", "head" matches "headphones").
 * - Relevance Scoring: Combines wildcard matching with boosted `multi_match` (`name^3`, `description`)
 *   so exact whole-word matches rank higher than partial matches.
 * - Empty Query Fallback: Defaults to `match_all: {}` when `q` is absent, returning all products chronologically.
 * - Pagination: Calculates offset `from = (page - 1) * limit` and page count `totalPages = Math.ceil(total / limit)`.
 */

import { Injectable, Logger } from '@nestjs/common';
import { ElasticsearchService } from '../elasticsearch/elasticsearch.service';
import { SearchProductsDto } from './dto/search-products.dto';
import { SearchProductsResult } from './interfaces/search-products-result.interface';
import { PRODUCT_INDEX } from './constants/product-index.constant';
import { ProductEsDocument } from './products-indexing.service';

@Injectable()
export class ProductsSearchService {
  private readonly logger = new Logger(ProductsSearchService.name);

  constructor(private readonly esService: ElasticsearchService) {}

  /**
   * Executes a search query against the Elasticsearch `products` index.
   *
   * How it works:
   * 1. Sanitizes and normalizes `page` (min: 1) and `limit` (max: 100).
   * 2. Calculates the Elasticsearch pagination offset: `from = (page - 1) * limit`.
   * 3. Constructs the query:
   *    - If `q` is provided: builds a `bool.should` query pairing `multi_match` (for relevance scoring)
   *      with a wildcard `query_string` (`*word1* AND *word2*`) for "contains" substring matching.
   *    - If `q` is empty: uses `match_all: {}`.
   * 4. Sends search request to Elasticsearch via `esService.client.search`.
   * 5. Unpacks document sources from `response.hits.hits` and extracts total count from `response.hits.total`.
   * 6. Calculates `totalPages = Math.ceil(totalResults / limit)` and returns a standardized response.
   *
   * @param dto - Validated query parameters (`q`, `page`, `limit`).
   * @returns SearchProductsResult containing products array, total count, and pagination metadata.
   */
  async search(dto: SearchProductsDto): Promise<SearchProductsResult> {
    const page = Math.max(1, dto.page ?? 1);
    const limit = Math.min(100, Math.max(1, dto.limit ?? 10));
    const from = (page - 1) * limit;

    const queryText = dto.q?.trim();

    // Substring "contains" search combined with full-text scoring
    let esQuery: Record<string, any>;

    if (queryText) {
      // Escape special Lucene characters (+ - = && || > < ! ( ) { } [ ] ^ " ~ * ? : \ /)
      const cleanText = queryText.replace(/([+\-=&|><!(){}[\]^"~*?:\\/])/g, '\\$1');
      const tokens = cleanText.split(/\s+/).filter(Boolean);
      const wildcardQuery = tokens.map((t) => `*${t}*`).join(' AND ');

      esQuery = {
        bool: {
          should: [
            // Boost exact/analyzed whole-token matches in name (3x) and description
            {
              multi_match: {
                query: queryText,
                fields: ['name^3', 'description'],
                type: 'best_fields',
                boost: 2.0,
              },
            },
            // Substring / wildcard "contains" match across words
            {
              query_string: {
                query: wildcardQuery,
                fields: ['name^3', 'description'],
                default_operator: 'AND',
              },
            },
          ],
          minimum_should_match: 1,
        },
      };
    } else {
      // Empty query fallback: return all documents
      esQuery = {
        match_all: {},
      };
    }

    try {
      const response = await this.esService.client.search<ProductEsDocument>({
        index: PRODUCT_INDEX,
        from,
        size: limit,
        body: {
          query: esQuery,
        },
      });

      // Extract raw document sources from search hits
      const hits = response.hits?.hits ?? [];
      const products: ProductEsDocument[] = hits
        .map((hit) => hit._source)
        .filter((source): source is ProductEsDocument => Boolean(source));

      // Extract total hits count safely (handles both number and SearchTotalHits object)
      const rawTotal = response.hits?.total;
      const totalResults =
        typeof rawTotal === 'number'
          ? rawTotal
          : typeof rawTotal === 'object' && rawTotal !== null
            ? rawTotal.value
            : 0;

      const totalPages = totalResults > 0 ? Math.ceil(totalResults / limit) : 0;

      return {
        products,
        totalResults,
        currentPage: page,
        pageSize: limit,
        totalPages,
      };
    } catch (error: any) {
      this.logger.error(`Product search failed: ${error?.message || error}`);
      throw error;
    }
  }
}
