# Fullstack Monorepo (Next.js + NestJS + Elasticsearch + PostgreSQL)

A Turborepo monorepo setup with **NestJS** backend and **Next.js** frontend.

## Architecture

- **Frontend**: Next.js (`apps/web`) - running at `http://localhost:3000`
- **Backend**: NestJS (`apps/backend`) - running at `http://localhost:4000`
- **Database**: PostgreSQL 16 (`searchkit-postgres`) - `localhost:5432`
- **Search Engine**: Elasticsearch 8.19.0 (`searchkit-elasticsearch`) - `http://localhost:9200`
- **Search Engine Admin UI**: Kibana 8.19.0 (`searchkit-kibana`) - `http://localhost:5601`
- **DB Admin UI**: pgAdmin 4 (`searchkit-pgadmin`) - `http://localhost:5050`
- **Shared Packages**:
  - `@repo/ui`: Shared React UI components
  - `@repo/typescript-config`: Shared TypeScript configurations
  - `@repo/eslint-config`: Shared ESLint configurations

---

## Getting Started

### 1. Start Infrastructure (PostgreSQL, Elasticsearch, pgAdmin)

```sh
docker compose up -d
```

- **pgAdmin**: `http://localhost:5050`
  - Email: `admin@admin.com`
  - Password: `admin`
  - Database Host: `postgres`, Port: `5432`, User/Pass/DB: `searchkit`
- **Elasticsearch**: `http://localhost:9200`
- **Kibana (ES Admin UI)**: `http://localhost:5601`
  - Web UI for Elasticsearch: Dev Tools console, Index Management, Document Discover.
- **Elasticsearch CLI Cheatsheet**: see [root/elastic-commands.md](root/elastic-commands.md) for terminal cURL commands.

### 2. Install Dependencies

```sh
pnpm install
```

### 3. Database Migration & Seed

Run migrations to create tables in PostgreSQL and load demo products:

```sh
# Apply database migrations
pnpm --filter backend db:migrate

# Seed demo products (idempotent, safe to run multiple times)
pnpm --filter backend db:seed

# Or clean and re-seed from scratch
pnpm --filter backend db:seed:reset
```

### 4. Elasticsearch Indexing & Sync

Initialize the `products` index with explicit mappings and sync from PostgreSQL:

```sh
# Create index (if not exists) and bulk-sync all products from PostgreSQL
pnpm --filter backend es:sync
```

Or via REST API endpoints while the backend is running:
- `POST http://localhost:4000/products/index/init` - Initialize index
- `POST http://localhost:4000/products/index/sync` - Bulk sync all products
- `GET http://localhost:4000/products/index/mapping` - View explicit mapping
- `GET http://localhost:4000/products/index/count` - View indexed document count

### 5. Product Search API

Search product documents in Elasticsearch with pagination:

- **Endpoint**: `GET /products/search`
- **Query Parameters**:
  - `q` (optional): Search keyword across `name` and `description` (falls back to `match_all` if omitted or empty).
  - `page` (optional): Page number (defaults to `1`, minimum `1`).
  - `limit` (optional): Results per page (defaults to `10`, minimum `1`, maximum `100`).

#### Examples:

```sh
# Search for wireless headphones (page 1, 10 items)
curl "http://localhost:4000/products/search?q=wireless+headphones"

# Custom pagination (page 2, 5 items)
curl "http://localhost:4000/products/search?q=monitor&page=2&limit=5"

# Browse all products (empty query fallback to match_all)
curl "http://localhost:4000/products/search?page=1&limit=20"
```

#### Run Unit Tests:

```sh
pnpm --filter backend test
```

### 6. Next.js Search Interface

Access the developer demo search interface at:
- **URL**: `http://localhost:3000`
- **Features**:
  - Live debounced search (300ms) and explicit "Search" button.
  - Full-text search across `name` and `description` powered by Elasticsearch.
  - Clean display of product title, price, brand, category, description, and tags.
  - Page-by-page offset pagination.
  - Loading, empty, and error states with retry capabilities.
  - Configurable backend URL via `NEXT_PUBLIC_API_URL` in `apps/web/.env.local`.

### 7. Run Development Servers

Run both frontend (Next.js) and backend (NestJS) concurrently:

```sh
pnpm dev
```

Or run individually:

```sh
# NestJS Backend
pnpm --filter backend dev

# Next.js Frontend
pnpm --filter web dev
```

### 4. Build

```sh
pnpm build
```
