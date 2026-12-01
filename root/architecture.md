# System Architecture & Codebase Reference

This document provides a comprehensive overview of the system architecture, component interactions, data flows, and a complete file-by-file directory index of what each file does.

---

## 1. High-Level Architecture Overview

The system is a **full-stack e-commerce search platform** built as a **Turborepo monorepo** with a separated frontend, backend, database, search engine, and management infrastructure.

```
                           +--------------------------------+
                           |  Next.js 16 Web Frontend       |
                           |  (apps/web: port 3000)         |
                           +---------------+----------------+
                                           |
                              HTTP / REST  | (NEXT_PUBLIC_API_URL)
                                           v
                           +--------------------------------+
                           |  NestJS 11 Backend API         |
                           |  (apps/backend: port 4000)     |
                           +-------+----------------+-------+
                                   |                |
                     Prisma Client |                | Official ES Client
                     (SQL / CRUD)  |                | (Contains Wildcard /
                                   v                |  Multi-Match Search)
    +--------------------------------+            +--------------------------------+
    | PostgreSQL 16 Database         |            | Elasticsearch 8.19 Search      |
    | (Port 5432 - `products` table) |            | (Port 9200 - `products` index) |
    +----------------+---------------+            +--------------------------------+
                     ^
                     | Management UI
    +----------------+---------------+
    | pgAdmin 4 (Port 5050)          |
    +--------------------------------+
```

### Core Architecture Principles
1. **CQRS-like Search Pattern:**
   - **PostgreSQL (System of Record):** Handles relational storage, schema integrity, UUID primary keys, exact data types, and transactional persistence via **Prisma ORM**.
   - **Elasticsearch (Search Engine):** Dedicated to high-speed full-text searching, contains substring matching, and future faceted filters.
2. **Modular NestJS Architecture:** Encapsulates domain logic into isolated modules (`ProductsModule`, `PrismaModule`, `ElasticsearchModule`).
3. **Client-Side Debounced Frontend:** Next.js application that provides instantaneous search feedback (300ms debounce) with error, loading, and pagination states.
4. **Repeatable & Deterministic Operations:** Both database seeding and Elasticsearch indexing use deterministic UUIDs and idempotent upsert operations.

---

## 2. Ports & Service Infrastructure

| Service | Technology | Port | Access / Role |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js 16 (React 19) | `3000` | User Search Interface (`http://localhost:3000`) |
| **Backend API** | NestJS 11 | `4000` | REST API (`http://localhost:4000`) |
| **PostgreSQL** | PostgreSQL 16 Alpine | `5432` | Relational database (`searchkit:searchkit@localhost:5432/searchkit`) |
| **Elasticsearch** | Elasticsearch 8.19.0 | `9200` | Search Engine (`http://localhost:9200`) |
| **Kibana** | Kibana 8.19.0 | `5601` | Elasticsearch Admin & Dev Tools (`http://localhost:5601`) |
| **pgAdmin 4** | pgAdmin 4 Container | `5050` | Database Web UI (`admin@admin.com` / `admin`) |

---

## 3. Data Flow & Core Mechanisms

### A. Product Search Flow (`GET /products/search?q=...&page=...&limit=...`)
1. User types in `apps/web` search bar (or submits form).
2. `useDebounce` hook buffers input for 300ms.
3. `apps/web/lib/api.ts` sends an HTTP GET request to `http://localhost:4000/products/search`.
4. `ProductsController.search` validates parameters via `SearchProductsDto` (`page >= 1`, `limit <= 100`).
5. `ProductsSearchService` executes a composite `bool.should` query against Elasticsearch:
   - **`query_string` with `*token*` wildcards:** Provides true "contains" substring matching.
   - **`multi_match` on `name^3` and `description`:** Provides relevancy scoring and boosting.
   - **`match_all` fallback:** Used when `q` is empty or omitted.
6. Hits, total count, current page, page size, and total pages are returned to Next.js.
7. Next.js renders `ProductCard` items with images, pricing, badges, and pagination.

### B. Product Mutation Flow (`POST /products`)
1. Client submits product payload validated against `CreateProductDto`.
2. `ProductsService.create` inserts product into PostgreSQL via `PrismaService`.
3. `ProductsController` asynchronously calls `ProductsIndexingService.indexProduct` to keep Elasticsearch in sync.

### C. Database Seeding & ES Sync
1. `apps/backend/prisma/seed.ts` reads 320 deterministic items from `apps/backend/prisma/data/products.json`.
2. Uses `prisma.product.upsert` based on deterministic UUIDs (`00000000-0000-4000-8000-000000000001` through `...320`) to safely insert/update without creating duplicates.
3. `apps/backend/src/scripts/init-and-sync-es.ts` (`pnpm --filter backend es:sync`) recreates the Elasticsearch index with explicit schema and bulk-indexes all records from PostgreSQL into Elasticsearch.

---

## 4. File-by-File Directory Reference

### Root Directory

| Path | Purpose |
| :--- | :--- |
| `docker-compose.yml` | Multi-container Docker configuration running PostgreSQL 16, Elasticsearch 8.19, Kibana 8.19, and pgAdmin 4 with health checks and persistent volumes. |
| `package.json` | Root workspace package manifest configuring Turborepo scripts (`build`, `dev`, `lint`), dev dependencies, and engines. |
| `pnpm-workspace.yaml` | Workspace configuration defining active packages (`apps/*`, `packages/*`) and dependency script build permissions (`allowBuilds`). |
| `pnpm-lock.yaml` | Deterministic dependency tree lockfile. |
| `turbo.json` | Turborepo pipeline configuration managing task dependencies, environment inputs, and build caching (`dist/**`, `.next/**`). |
| `.env` | Master environment variables file containing database connection strings, Elasticsearch hosts, and default ports. |
| `.gitignore` | Git ignore rules for node_modules, build artifacts, env files, and logs. |
| `README.md` | Primary developer documentation containing quickstart instructions, commands, architecture details, and verification examples. |
| `.agents/rules/coding-standards.md` | Agent standards governing clean code, modularity, change pre-explanations, and root documentation file maintenance. |
| `root/2026-11-21.md` | Date-wise activity changelog detailing every change made on November 21, 2026. |
| `root/2026-11-22.md` | Date-wise activity changelog detailing every change made on November 22, 2026. |
| `root/elastic-commands.md` | Essential Elasticsearch terminal commands cheat sheet (cURL operations for health, indices, mappings, CRUD, wildcard queries, aggregations). |
| `root/architecture.md` | This file; definitive architectural reference and file index for the repository. |

---

### Backend Application (`apps/backend`)

| Path | Purpose |
| :--- | :--- |
| `package.json` | NestJS package manifest with scripts (`start`, `dev`, `build`, `test`, `db:migrate`, `db:seed`, `es:sync`) and dependencies. |
| `nest-cli.json` | Nest CLI compiler options and schematic definitions. |
| `tsconfig.json` | TypeScript compiler configuration enabling decorators and CommonJS output to `./dist`. |
| `tsconfig.build.json` | Build-specific TypeScript configuration excluding tests and non-production files. |
| `jest.config.js` | Test runner configuration for unit and integration testing with `ts-jest`. |
| `.env` | Backend local environment configuration (`PORT`, `DATABASE_URL`, `ELASTICSEARCH_NODE`). |
| `.env.example` | Template environment file for backend setup. |

#### Database & Prisma (`apps/backend/prisma`)
| Path | Purpose |
| :--- | :--- |
| `prisma/schema.prisma` | PostgreSQL schema definition specifying the `Product` entity (`id`, `name`, `description`, `category`, `brand`, `price`, `tags`, `imageUrl`, `createdAt`). |
| `prisma/generate-dataset.js` | Utility script that deterministically generates 320 realistic products with Unsplash images across 8 categories. |
| `prisma/data/products.json` | The 320-item deterministic dataset used for seeding. |
| `prisma/seed.ts` | Repeatable, idempotent database seed script using Prisma `upsert` and supporting `--reset`. |
| `prisma/migrations/` | Version-controlled SQL migration scripts generated by Prisma. |

#### Backend Source Code (`apps/backend/src`)
| Path | Purpose |
| :--- | :--- |
| `src/main.ts` | Application entry point: initializes NestJS app on port `4000`, enables CORS, and registers global `ValidationPipe`. |
| `src/app.module.ts` | Root module importing `ConfigModule`, `PrismaModule`, `ElasticsearchModule`, and `ProductsModule`. |
| `src/app.controller.ts` | Root controller providing `/` and `/health` endpoints. |
| `src/app.service.ts` | Root service returning greeting and uptime health check payload. |

#### Prisma Subsystem (`apps/backend/src/prisma`)
| Path | Purpose |
| :--- | :--- |
| `src/prisma/prisma.service.ts` | Extends `PrismaClient` with `OnModuleInit` and `OnModuleDestroy` hooks to manage PostgreSQL connection lifecycle. |
| `src/prisma/prisma.module.ts` | Global NestJS module exporting `PrismaService` throughout the backend. |

#### Elasticsearch Subsystem (`apps/backend/src/elasticsearch`)
| Path | Purpose |
| :--- | :--- |
| `src/elasticsearch/elasticsearch.service.ts` | Wraps `@nestjs/elasticsearch`, executes startup connection ping checks, and provides error-resilient client access. |
| `src/elasticsearch/elasticsearch.module.ts` | Global NestJS module registering asynchronous Elasticsearch connection options from `ConfigService`. |

#### Products Domain (`apps/backend/src/products`)
| Path | Purpose |
| :--- | :--- |
| `src/products/products.module.ts` | Encapsulates the product domain, registering controllers and indexing/search services. |
| `src/products/products.controller.ts` | REST controller exposing product CRUD (`POST /products`, `GET /products`, `GET /products/:id`) and search endpoints (`GET /products/search`, `POST /products/index/init`, `POST /products/index/sync`, `GET /products/index/mapping`, `GET /products/index/count`). |
| `src/products/products.service.ts` | Handles transactional database persistence and queries using Prisma (`create`, `findAll`, `findOne`). |
| `src/products/products-search.service.ts` | Implements Elasticsearch querying with pagination, safe bounds, `match_all` fallback, and `contains` wildcard/multi-match logic. |
| `src/products/products-search.service.spec.ts` | Jest unit test suite covering search queries, pagination math, empty queries, and error handling. |
| `src/products/products-indexing.service.ts` | Manages Elasticsearch index lifecycle (`initializeIndex`), single document indexing (`indexProduct`), bulk indexing (`bulkIndex`), and PostgreSQL synchronization (`syncAllFromDatabase`). |
| `src/products/constants/product-index.constant.ts` | Holds the index name (`products`) and the explicit `dynamic: 'strict'` mapping schema with custom field definitions. |
| `src/products/dto/create-product.dto.ts` | Input validation rules for creating products using `class-validator` and `class-transformer`. |
| `src/products/dto/search-products.dto.ts` | Input validation rules for search parameters (`q`, `page`, `limit`). |
| `src/products/interfaces/search-products-result.interface.ts` | TypeScript interface defining the standardized search API response structure. |
| `src/scripts/init-and-sync-es.ts` | Standalone script executed via `pnpm es:sync` to create the ES index and synchronize all PostgreSQL records. |

---

### Frontend Application (`apps/web`)

| Path | Purpose |
| :--- | :--- |
| `package.json` | Next.js 16 package manifest with dependencies, scripts (`dev`, `build`, `start`, `lint`), and workspace references. |
| `tsconfig.json` | Next.js TypeScript configuration extending `@repo/typescript-config/nextjs.json`. |
| `.env.local` | Local frontend environment variables containing `NEXT_PUBLIC_API_URL`. |
| `.env.local.example` | Template for frontend environment settings. |
| `app/layout.tsx` | Next.js root layout defining typography variables (Geist), metadata, and HTML structure. |
| `app/globals.css` | Global baseline styles for light/dark theme variables, resets, and typography. |
| `app/page.tsx` | Main interactive Client Component coordinating search state, debouncing, data fetching, and state views. |
| `app/search.module.css` | Native CSS Module providing clean, professional developer-demo styling, grid layouts, image frames, and animations. |
| `lib/types.ts` | Frontend TypeScript definitions for `Product`, `SearchProductsResponse`, and `SearchProductsParams`. |
| `lib/api.ts` | Typed fetch client communicating with `NEXT_PUBLIC_API_URL/products/search`. |
| `lib/useDebounce.ts` | Reusable React hook debouncing rapid text input for search queries. |
| `components/SearchBar.tsx` | Reusable search input component featuring clear icon, submit button, and accessibility tags. |
| `components/ProductCard.tsx` | Reusable product card rendering images with lazy loading, error fallbacks, price formatting, badges, and tags. |
| `components/ProductList.tsx` | Responsive CSS grid layout for displaying collections of `ProductCard` components. |
| `components/Pagination.tsx` | Page navigation bar featuring Previous/Next buttons, page indicators, and result range summaries. |
| `components/StateViews.tsx` | Modular UI states: `LoadingState` (spinner), `EmptyState` (no matches found), and `ErrorState` (error message with retry). |

---

### Shared Monorepo Packages (`packages/`)

| Path | Purpose |
| :--- | :--- |
| `packages/typescript-config/` | Shared `tsconfig` definitions (`base.json`, `nextjs.json`) extended by backend and frontend apps. |
| `packages/eslint-config/` | Shared ESLint configurations across the monorepo. |
| `packages/ui/` | Shared React component package available for cross-app components. |

---

## 5. Code Documentation Standards

Every backend file in `apps/backend/src` contains structured JSDoc comments detailing:
- **File Header:** The file's role and architectural responsibility.
- **Class / Module Level:** How the class integrates into NestJS's dependency injection container.
- **Function / Method Level:** Step-by-step breakdown of how the logic operates, parameter types, return contracts, and potential exceptions.
