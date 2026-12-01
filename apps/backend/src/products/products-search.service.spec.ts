import { Test, TestingModule } from '@nestjs/testing';
import { ProductsSearchService } from './products-search.service';
import { ElasticsearchService } from '../elasticsearch/elasticsearch.service';
import { PRODUCT_INDEX } from './constants/product-index.constant';
import { ProductEsDocument } from './products-indexing.service';

describe('ProductsSearchService', () => {
  let service: ProductsSearchService;
  let mockEsClient: {
    search: jest.Mock;
  };

  const sampleProducts: ProductEsDocument[] = [
    {
      id: '00000000-0000-4000-8000-000000000001',
      name: 'ApexTech Prime 100 Plus',
      description: 'The ApexTech Prime 100 Plus is a 5G flagship smartphone.',
      category: 'smartphones',
      brand: 'ApexTech',
      price: 498.99,
      tags: ['smartphones', '5g', 'flagship'],
      createdAt: '2026-01-02T03:07:00.000Z',
    },
    {
      id: '00000000-0000-4000-8000-000000000002',
      name: 'NovaCore Edge 117 Pro',
      description: 'The NovaCore Edge 117 Pro is a compact high-performance phone.',
      category: 'smartphones',
      brand: 'NovaCore',
      price: 636.99,
      tags: ['smartphones', 'amoled', 'mobile'],
      createdAt: '2026-01-03T06:14:00.000Z',
    },
  ];

  beforeEach(async () => {
    mockEsClient = {
      search: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsSearchService,
        {
          provide: ElasticsearchService,
          useValue: {
            client: mockEsClient,
          },
        },
      ],
    }).compile();

    service = module.get<ProductsSearchService>(ProductsSearchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('search', () => {
    it('should search with contains wildcard and multi_match when q is provided', async () => {
      mockEsClient.search.mockResolvedValueOnce({
        hits: {
          total: { value: 2, relation: 'eq' },
          hits: sampleProducts.map((p) => ({ _source: p })),
        },
      });

      const result = await service.search({ q: 'smartphone', page: 1, limit: 10 });

      expect(mockEsClient.search).toHaveBeenCalledWith({
        index: PRODUCT_INDEX,
        from: 0,
        size: 10,
        body: {
          query: {
            bool: {
              should: [
                {
                  multi_match: {
                    query: 'smartphone',
                    fields: ['name^3', 'description'],
                    type: 'best_fields',
                    boost: 2.0,
                  },
                },
                {
                  query_string: {
                    query: '*smartphone*',
                    fields: ['name^3', 'description'],
                    default_operator: 'AND',
                  },
                },
              ],
              minimum_should_match: 1,
            },
          },
        },
      });

      expect(result.products).toHaveLength(2);
      expect(result.totalResults).toBe(2);
      expect(result.currentPage).toBe(1);
      expect(result.pageSize).toBe(10);
      expect(result.totalPages).toBe(1);
    });

    it('should search with match_all when q is empty or only whitespace', async () => {
      mockEsClient.search.mockResolvedValueOnce({
        hits: {
          total: { value: 320, relation: 'eq' },
          hits: sampleProducts.map((p) => ({ _source: p })),
        },
      });

      const result = await service.search({ q: '   ', page: 1, limit: 10 });

      expect(mockEsClient.search).toHaveBeenCalledWith({
        index: PRODUCT_INDEX,
        from: 0,
        size: 10,
        body: {
          query: {
            match_all: {},
          },
        },
      });

      expect(result.totalResults).toBe(320);
      expect(result.totalPages).toBe(32);
    });

    it('should search with match_all when q is undefined', async () => {
      mockEsClient.search.mockResolvedValueOnce({
        hits: {
          total: { value: 0, relation: 'eq' },
          hits: [],
        },
      });

      const result = await service.search({});

      expect(mockEsClient.search).toHaveBeenCalledWith({
        index: PRODUCT_INDEX,
        from: 0,
        size: 10,
        body: {
          query: {
            match_all: {},
          },
        },
      });

      expect(result.products).toEqual([]);
      expect(result.totalResults).toBe(0);
      expect(result.totalPages).toBe(0);
    });

    it('should calculate pagination correctly for page 2 and custom limit', async () => {
      mockEsClient.search.mockResolvedValueOnce({
        hits: {
          total: { value: 55, relation: 'eq' },
          hits: sampleProducts.map((p) => ({ _source: p })),
        },
      });

      const result = await service.search({ q: 'laptop', page: 2, limit: 20 });

      expect(mockEsClient.search).toHaveBeenCalledWith({
        index: PRODUCT_INDEX,
        from: 20,
        size: 20,
        body: {
          query: {
            bool: {
              should: [
                {
                  multi_match: {
                    query: 'laptop',
                    fields: ['name^3', 'description'],
                    type: 'best_fields',
                    boost: 2.0,
                  },
                },
                {
                  query_string: {
                    query: '*laptop*',
                    fields: ['name^3', 'description'],
                    default_operator: 'AND',
                  },
                },
              ],
              minimum_should_match: 1,
            },
          },
        },
      });

      expect(result.currentPage).toBe(2);
      expect(result.pageSize).toBe(20);
      expect(result.totalResults).toBe(55);
      expect(result.totalPages).toBe(3);
    });

    it('should handle Elasticsearch errors properly', async () => {
      mockEsClient.search.mockRejectedValueOnce(new Error('ES Connection timeout'));

      await expect(service.search({ q: 'phone' })).rejects.toThrow('ES Connection timeout');
    });
  });
});
