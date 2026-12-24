# Greeting & Invitation Card Customization Platform

A clean, scalable monorepo foundation for a Greeting & Invitation Card Customization Platform.

## Technology Stack

| Area | Technology |
|---|---|
| Package Manager | pnpm |
| Monorepo | pnpm Workspaces |
| Customer Frontend | Astro + React + TypeScript |
| Admin Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS |
| Backend | Cloudflare Workers + Hono |
| Database | Cloudflare D1 |
| ORM | Drizzle ORM |
| Storage | Cloudflare R2 (with local abstraction) |
| Editor Engine | Fabric.js |
| Validation | Zod |
| Icons | Lucide |
| Version Control | Git |

## Folder Structure

```text
GREETING-PLATFORM/
├── apps/
│   ├── customer-web/     # Customer-facing Astro + React application
│   └── admin-web/        # Admin React + Vite dashboard
├── workers/
│   └── api/              # Cloudflare Workers + Hono backend API
├── packages/
│   ├── editor/           # Shared Fabric.js editor engine wrapper
│   ├── design-schema/    # Shared Zod schemas for design documents
│   ├── validation/       # Shared request/input validation schemas
│   ├── shared/           # Shared constants and utilities
│   └── types/            # Shared TypeScript interfaces
├── database/
│   ├── schema/           # Drizzle ORM schema definitions
│   ├── migrations/       # D1 SQL migrations
│   └── seed/             # Database seed scripts
├── docs/                 # Project documentation
├── scripts/              # Utility scripts
└── .github/workflows/    # CI/CD workflows
```

## Responsibilities

### Applications
- **`apps/customer-web`**: Customer-facing storefront and template customization interface (port `4321`).
- **`apps/admin-web`**: Standalone admin dashboard for uploading ready-made templates (port `5173`).
- **`workers/api`**: Backend API powered by Hono on Cloudflare Workers (port `8787`), handling database access, storage, payment verification, and download authorization.

### Shared Packages
- **`packages/editor`**: Reusable Fabric.js editor configuration and helpers.
- **`packages/design-schema`**: Zod schemas defining the structure of template and customer design documents.
- **`packages/validation`**: Reusable Zod validation schemas.
- **`packages/shared`**: Common constants and cross-app helpers.
- **`packages/types`**: Shared TypeScript types (API contracts, domain types).

## Local Installation & Setup

1. **Install dependencies**:
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   - Copy `.env.example` to `.env` if needed for local overrides.
   - Copy `workers/api/.dev.vars.example` to `workers/api/.dev.vars` for Worker local secrets.

3. **Run local D1 database migrations**:
   ```bash
   pnpm db:migrate:local
   ```

## Development Commands

Start all three applications concurrently:
```bash
pnpm dev
```

Or run each application individually:
```bash
pnpm dev:customer   # http://localhost:4321
pnpm dev:admin      # http://localhost:5173
pnpm dev:api        # http://localhost:8787
```

## Local URLs

| Application | Local URL |
|---|---|
| Customer Website | http://localhost:4321 |
| Admin Panel | http://localhost:5173 |
| Backend API | http://localhost:8787 |
| API Health Check | http://localhost:8787/api/health |

## Database Migration Commands

- Generate a new Drizzle migration:
  ```bash
  pnpm db:generate
  ```
- Apply migrations to local D1:
  ```bash
  pnpm db:migrate:local
  ```

## Build & Verification Commands

```bash
pnpm typecheck
pnpm lint
pnpm build
```
