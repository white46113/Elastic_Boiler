/**
 * @file product-index.constant.ts
 * @description Elasticsearch Product Index Settings & Schema Mappings
 *
 * Defines the physical index configuration for the `products` index in Elasticsearch:
 * - Index Name: `products`
 * - `dynamic: 'strict'`: Disallows automatic dynamic mapping for unmapped fields, ensuring strict data hygiene.
 * - Field Types:
 *   - `id`: `keyword` (exact match, no tokenization)
 *   - `name`: `text` with `keyword` subfield for both full-text search and alphabetical sorting
 *   - `description`: `text` analyzed with the standard analyzer for BM25 full-text scoring
 *   - `category` & `brand`: `keyword` with `text` subfield for faceted filtering, aggregations, and search
 *   - `price`: `scaled_float` (scaling_factor: 100) storing 2-decimal currency as integers for memory/disk efficiency
 *   - `tags`: `keyword` for exact multi-tag filtering
 *   - `imageUrl`: `keyword` with `index: false` to store image paths without search indexing overhead
 *   - `createdAt`: `date` for chronological sorting and range queries
 */

export const PRODUCT_INDEX = 'products';

export const PRODUCT_INDEX_MAPPING = {
  mappings: {
    dynamic: 'strict' as const,
    properties: {
      id: {
        type: 'keyword',
      },
      name: {
        type: 'text',
        fields: {
          keyword: {
            type: 'keyword',
            ignore_above: 256,
          },
        },
      },
      description: {
        type: 'text',
      },
      category: {
        type: 'keyword',
        fields: {
          text: {
            type: 'text',
          },
        },
      },
      brand: {
        type: 'keyword',
        fields: {
          text: {
            type: 'text',
          },
        },
      },
      price: {
        type: 'scaled_float',
        scaling_factor: 100,
      },
      tags: {
        type: 'keyword',
      },
      imageUrl: {
        type: 'keyword',
        index: false,
      },
      createdAt: {
        type: 'date',
      },
    },
  },
  settings: {
    number_of_shards: 1,
    number_of_replicas: 0,
    analysis: {
      analyzer: {
        default: {
          type: 'standard',
        },
      },
    },
  },
};
