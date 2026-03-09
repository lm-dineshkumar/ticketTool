# 🏢 Multi-Tenant SaaS Application

A production-ready multi-tenant SaaS backend built with **Node.js**, **Express**, **TypeScript**, **TypeORM**, **Zod**, and **JWT authentication**.

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Single PostgreSQL Database                  │
├──────────────────┬──────────────────┬────────────────────────┤
│   common schema  │  tenant_acme     │  tenant_globex         │
│  ┌─────────────┐ │ ┌──────────────┐ │ ┌──────────────┐       │
│  │ users       │ │ │ products     │ │ │ products     │       │
│  │ tenants     │ │ │ customers    │ │ │ customers    │       │
│  │ roles       │ │ │ orders       │ │ │ orders       │       │
│  │ permissions │ │ └──────────────┘ │ └──────────────┘       │
│  │ tenant_users│ │                  │                        │
│  └─────────────┘ │                  │                        │
└──────────────────┴──────────────────┴────────────────────────┘
```

### Key Design Decisions
- **Single DB, Multiple Schemas**: Each tenant gets its own PostgreSQL schema for complete data isolation
- **Common Schema**: Shared tables (users, roles, permissions) live in a `common` schema
- **Dynamic Schema Creation**: When a new tenant is created, a new PG schema is automatically provisioned
- **Per-Tenant DataSources**: TypeORM DataSources are lazily created and cached per tenant schema

## Quick Start

### Prerequisites
- Node.js >= 18
- PostgreSQL >= 14

### 1. Setup Database
```bash
# Create the database
psql -U postgres -c "CREATE DATABASE multi_tenant_saas;"

# Enable UUID extension
psql -U postgres -d multi_tenant_saas -c 'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";'
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Install & Run
```bash
npm install
npm run dev
```

The server will:
1. Connect to PostgreSQL
2. Create the `common` schema and tables
3. Seed roles, permissions, and a super admin user
4. Start listening on port 3000

### Default Super Admin
- **Email**: `admin@saas.com`
- **Password**: `Admin@123`

## API Reference

### 🔐 Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login (returns JWT + tenant list) |
| POST | `/api/auth/refresh` | Refresh access token |
| GET | `/api/auth/profile` | Get current user profile |

### 🏢 Tenant Management

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/tenants` | Create new tenant | Any authenticated user |
| GET | `/api/tenants` | List all tenants | Super admin |
| GET | `/api/tenants/:id` | Get tenant details | Super admin |
| PATCH | `/api/tenants/:id` | Update tenant | Super admin |
| POST | `/api/tenants/:id/users` | Add user to tenant | Super admin |
| DELETE | `/api/tenants/:id/users/:userId` | Remove user | Super admin |
| PATCH | `/api/tenants/:id/users/:userId/role` | Change user role | Super admin |

### 📦 Tenant Data (Schema-Isolated)

All data routes require: `Authorization: Bearer <token>` + tenant context via `:tenantId` in URL.

| Method | Endpoint | Permission |
|--------|----------|------------|
| GET | `/api/tenant/:tenantId/products` | read:products |
| POST | `/api/tenant/:tenantId/products` | create:products |
| PATCH | `/api/tenant/:tenantId/products/:id` | update:products |
| DELETE | `/api/tenant/:tenantId/products/:id` | delete:products |
| GET | `/api/tenant/:tenantId/customers` | read:customers |
| POST | `/api/tenant/:tenantId/customers` | create:customers |
| PATCH | `/api/tenant/:tenantId/customers/:id` | update:customers |
| DELETE | `/api/tenant/:tenantId/customers/:id` | delete:customers |
| GET | `/api/tenant/:tenantId/orders` | read:orders |
| POST | `/api/tenant/:tenantId/orders` | create:orders |
| PATCH | `/api/tenant/:tenantId/orders/:id` | update:orders |
| DELETE | `/api/tenant/:tenantId/orders/:id` | delete:orders |

## Roles & Permissions

| Role | Products | Customers | Orders |
|------|----------|-----------|--------|
| **super_admin** | Full access to ALL tenants | ✅ All | ✅ All |
| **tenant_admin** | CRUD | CRUD | CRUD |
| **tenant_user** | Create, Read, Update | Create, Read, Update | Create, Read, Update |
| **tenant_viewer** | Read only | Read only | Read only |

## Middleware Pipeline

```
Request
  → CORS
  → Helmet (security headers)
  → Body Parser
  → JWT Auth Middleware          ← Verifies Bearer token
  → Tenant Resolution Middleware ← Resolves schema from :tenantId
  → Permission Middleware        ← Checks role permissions
  → Zod Validation Middleware    ← Validates request body
  → Route Handler
  → Error Handler
```

## Example Workflow

```bash
# 1. Register a user
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"Test@1234"}'

# 2. Login as super admin
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@saas.com","password":"Admin@123"}'
# → Returns accessToken + refreshToken

# 3. Create a tenant
curl -X POST http://localhost:3000/api/tenants \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Corp","slug":"acme"}'
# → Creates 'tenant_acme' schema with products, customers, orders tables

# 4. Add user to tenant
curl -X POST http://localhost:3000/api/tenants/<tenantId>/users \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"userId":"<userId>","roleId":"<roleId>"}'

# 5. Create a product in tenant's schema
curl -X POST http://localhost:3000/api/tenant/<tenantId>/products \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"name":"Widget","price":29.99,"quantity":100}'
```

## Project Structure

```
src/
├── config/
│   ├── database.ts          # TypeORM data source config + tenant DS factory
│   └── env.ts               # Zod-validated environment config
├── entities/
│   ├── common/              # Shared schema entities
│   │   ├── User.ts
│   │   ├── Tenant.ts
│   │   ├── Role.ts
│   │   ├── Permission.ts
│   │   ├── RolePermission.ts
│   │   └── TenantUser.ts
│   └── tenant/              # Per-tenant schema entities
│       ├── Product.ts
│       ├── Customer.ts
│       └── Order.ts
├── middleware/
│   ├── auth.middleware.ts    # JWT verification
│   ├── tenant.middleware.ts  # Tenant resolution + DS init
│   ├── role.middleware.ts    # Permission checking
│   ├── validate.middleware.ts # Zod body validation
│   └── error.middleware.ts   # Global error handler
├── routes/
│   ├── auth.routes.ts
│   ├── tenant.routes.ts
│   └── data.routes.ts
├── controllers/
│   ├── auth.controller.ts
│   ├── tenant.controller.ts
│   └── data.controller.ts
├── services/
│   ├── auth.service.ts
│   ├── tenant.service.ts
│   ├── schema.service.ts    # Dynamic PG schema creation
│   └── seed.service.ts      # Initial data seeder
├── validators/
│   ├── auth.validator.ts
│   ├── tenant.validator.ts
│   └── data.validator.ts
├── utils/
│   ├── jwt.ts
│   ├── password.ts
│   └── response.ts
├── types/
│   └── express.d.ts
└── app.ts                   # Entry point
```

## Scripts

```bash
npm run dev        # Development with hot reload
npm run build      # TypeScript compilation
npm start          # Production (after build)
npm run typecheck  # Type checking without emitting
```
