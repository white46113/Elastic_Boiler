# Elasticsearch Essential Terminal Commands Cheat Sheet

This guide provides practical terminal commands (`curl`) and Dev Tools commands for managing, inspecting, and querying the Elasticsearch 8 cluster in this project.

- **Elasticsearch Base URL:** `http://localhost:9200`
- **Kibana Web UI (Dev Tools & Dashboards):** `http://localhost:5601`
- **Default Index:** `products`

---

## 1. Cluster Health & Status

### Check Cluster Health
```bash
curl -s "http://localhost:9200/_cluster/health?pretty"
```
*Expected: `status: "yellow"` or `"green"`.*

### Check Cluster Info & Version
```bash
curl -s "http://localhost:9200"
```

### List Nodes
```bash
curl -s "http://localhost:9200/_cat/nodes?v"
```

---

## 2. Index Management

### List All Indices with Document Count & Size
```bash
curl -s "http://localhost:9200/_cat/indices?v"
```

### View Document Count for `products` Index
```bash
curl -s "http://localhost:9200/products/_count?pretty"
```

### View Detailed Index Mapping (Schema)
```bash
curl -s "http://localhost:9200/products/_mapping?pretty"
```

### View Index Settings (Shards, Replicas, Analyzers)
```bash
curl -s "http://localhost:9200/products/_settings?pretty"
```

### Delete the `products` Index (Caution: Destructive)
```bash
curl -X DELETE "http://localhost:9200/products"
```

### Create `products` Index with Explicit Mapping
```bash
curl -X PUT "http://localhost:9200/products" -H "Content-Type: application/json" -d '{
  "mappings": {
    "dynamic": "strict",
    "properties": {
      "id": { "type": "keyword" },
      "name": {
        "type": "text",
        "fields": {
          "keyword": { "type": "keyword", "ignore_above": 256 }
        }
      },
      "description": { "type": "text" },
      "category": {
        "type": "keyword",
        "fields": { "text": { "type": "text" } }
      },
      "brand": {
        "type": "keyword",
        "fields": { "text": { "type": "text" } }
      },
      "price": { "type": "scaled_float", "scaling_factor": 100 },
      "tags": { "type": "keyword" },
      "imageUrl": { "type": "keyword", "index": false },
      "createdAt": { "type": "date" }
    }
  }
}'
```

---

## 3. Document Operations (CRUD)

### Get Document by ID
```bash
curl -s "http://localhost:9200/products/_doc/00000000-0000-4000-8000-000000000001?pretty"
```

### Index or Replace Single Document
```bash
curl -X PUT "http://localhost:9200/products/_doc/custom-id-1" -H "Content-Type: application/json" -d '{
  "id": "custom-id-1",
  "name": "NovaDesk Ultra 27 Monitor",
  "description": "Crisp 4K UHD designer display with HDR400.",
  "category": "monitors",
  "brand": "NovaCore",
  "price": 349.99,
  "tags": ["4k", "monitor", "hdr"],
  "imageUrl": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf",
  "createdAt": "2026-11-22T00:00:00.000Z"
}'
```

### Delete Document by ID
```bash
curl -X DELETE "http://localhost:9200/products/_doc/custom-id-1"
```

---

## 4. Searching & Querying

### A. Browse All Documents (`match_all`)
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "from": 0,
  "size": 5,
  "query": {
    "match_all": {}
  }
}'
```

### B. Full-Text Multi-Field Search (`multi_match`)
Searches across `name` and `description` with a 3x boost on the title:
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "query": {
    "multi_match": {
      "query": "wireless headphones",
      "fields": ["name^3", "description"],
      "type": "best_fields"
    }
  }
}'
```

### C. Substring "Contains" Search (Wildcard `query_string`)
Matches any product containing partial tokens like `"head"`, `"apex"`, or `"phone"`:
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "query": {
    "query_string": {
      "query": "*head*",
      "fields": ["name^3", "description"]
    }
  }
}'
```

### D. Exact Term / Filter Queries
Filter by category without scoring overhead:
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "query": {
    "bool": {
      "filter": [
        { "term": { "category": "headphones" } },
        { "term": { "brand": "AuraSound" } }
      ]
    }
  }
}'
```

### E. Numeric Range Query (Price Filter)
Find products priced between $100 and $500:
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "query": {
    "range": {
      "price": {
        "gte": 100.00,
        "lte": 500.00
      }
    }
  }
}'
```

### F. Sorting
Sort by price ascending or newest first:
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "size": 5,
  "query": { "match_all": {} },
  "sort": [
    { "price": { "order": "asc" } }
  ]
}'
```

---

## 5. Aggregations & Analytics

### Category Breakdown (Buckets Count)
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "size": 0,
  "aggs": {
    "categories": {
      "terms": {
        "field": "category",
        "size": 20
      }
    }
  }
}'
```

### Price Statistics (Min, Max, Avg)
```bash
curl -s -X POST "http://localhost:9200/products/_search?pretty" -H "Content-Type: application/json" -d '{
  "size": 0,
  "aggs": {
    "price_stats": {
      "stats": {
        "field": "price"
      }
    }
  }
}'
```

---

## 6. Project-Specific Sync Scripts

Run these from the workspace root to seed or re-index:

```bash
# Apply database migrations
pnpm --filter backend db:migrate

# Seed demo products in PostgreSQL
pnpm --filter backend db:seed

# Recreate Elasticsearch index and bulk-sync all products from PostgreSQL
pnpm --filter backend es:sync
```
