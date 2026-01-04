# Lumina

A NestJS application scaffolded with TypeORM, PostgreSQL, Redis, and JWT authentication.

## 📚 TL;DR - Documentation Quick Reference

This project includes comprehensive documentation covering best practices, coding standards, and configuration details. Here's a quick overview:

### 🎯 Quick Summary

**Best Practices Applied:**
- ✅ TypeORM with glob patterns for entity auto-discovery
- ✅ JWT using async `signAsync()` methods
- ✅ Redis with proper reconnection strategy and lifecycle management
- ✅ NestJS exceptions instead of generic Error
- ✅ Strict TypeScript mode with all safety checks enabled
- ✅ Modern ESLint rules with Vitest support
- ✅ Comprehensive Prettier formatting configuration

**Configuration Highlights:**
- TypeScript strict mode enabled (null checks, no implicit any, etc.)
- Granular path aliases (`@auth/*`, `@users/*`, `@config/*`, etc.)
- ESLint configured for Vitest (not Jest)
- Prettier with 80-char width, single quotes, trailing commas

**Coding Standards:**
- Domain-driven module structure
- Kebab-case file naming (`auth.service.ts`, `create-user.dto.ts`)
- PascalCase for classes, camelCase for variables
- DTOs with class-validator decorators
- Proper error handling with NestJS exceptions

For detailed information, refer to the individual documentation files listed above.

## Features

- 🚀 **NestJS** - Progressive Node.js framework
- 🗄️ **TypeORM** - Object-Relational Mapping for PostgreSQL
- 💾 **PostgreSQL** - Relational database
- 🔴 **Redis** - In-memory data store for caching and session management
- 🔐 **JWT Authentication** - Secure token-based authentication
- ✅ **Validation** - Request validation using Zod with nestjs-zod
- 🎯 **TypeScript** - Full TypeScript support

## Prerequisites

- Node.js (v18 or higher)
- Bun (package manager)
- PostgreSQL (v12 or higher)
- Redis (v6 or higher)

## Installation

1. Install dependencies:
```bash
bun install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
```env
# Application Configuration
APP_ENV=development
APP_NAME="Lumina Dev"
APP_URL="http://localhost:3000"
APP_PORT=3000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=lumina

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT Configuration
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=15m
```

4. Create the PostgreSQL database:
```bash
createdb lumina
```

5. Start Redis server:
```bash
redis-server
```

## Running the Application

### Development
```bash
bun run start:dev
```

### Production
```bash
bun run build
bun run start:prod
```

The application will be available at the URL specified in `APP_URL` (default: `http://localhost:3000`)

## API Endpoints

### Authentication

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login and get JWT tokens
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout (requires authentication)
- `GET /auth/me` - Get current user profile (requires authentication)

### Users

- `GET /users` - Get all users (requires authentication)
- `GET /users/profile` - Get current user profile (requires authentication)
- `GET /users/:id` - Get user by ID (requires authentication)
- `POST /users` - Create a new user
- `PATCH /users/:id` - Update user (requires authentication)
- `DELETE /users/:id` - Delete user (requires authentication)

### Health Check

- `GET /health` - Health check endpoint
- `GET /` - Hello World endpoint

## Project Structure

```
src/
├── common/              # Shared components across modules
│   ├── guards/         # Authentication/authorization guards
│   ├── interceptors/   # Interceptors
│   ├── filters/        # Exception filters
│   ├── pipes/          # Validation/transformation pipes
│   └── decorators/     # Custom decorators
├── modules/             # Feature modules (domain-driven)
│   ├── auth/           # Authentication module
│   │   ├── dto/        # Data Transfer Objects
│   │   ├── strategies/ # Passport strategies
│   │   ├── auth.controller.ts
│   │   ├── auth.module.ts
│   │   └── auth.service.ts
│   └── users/          # Users module
│       ├── dto/        # Data Transfer Objects
│       ├── entities/   # TypeORM entities
│       ├── users.controller.ts
│       ├── users.module.ts
│       └── users.service.ts
├── database/            # Database configuration module
│   └── database.module.ts
├── redis/               # Redis module
│   ├── redis.module.ts
│   └── redis.service.ts
├── config/              # Configuration files
│   └── data-source.ts  # TypeORM data source for migrations
├── migrations/          # Database migrations
├── app.module.ts        # Root module
├── app.controller.ts    # Root controller
├── app.service.ts       # Root service
└── main.ts              # Application entry point
```

**Test Directories:**
```
tests/                   # Unit and integration tests
├── *.spec.ts           # Test files
└── setup.ts            # Test setup configuration

tests-e2e/               # End-to-end tests
├── *.e2e-spec.ts       # E2E test files
└── setup-e2e.ts        # E2E test setup
```

## Database Migrations

The project uses TypeORM migrations for database schema management. **Always generate migrations from your entities** using the CLI.

**Initial Setup:**
```bash
# 1. Create the database (if not exists)
createdb lumina

# 2. Generate initial migration from entities
bun run migration:generate -- -n CreateUsersTable

# 3. Review the generated migration file

# 4. Run migrations to create tables
bun run migration:run
```

**Migration Commands:**
```bash
# Generate a new migration from entity changes (RECOMMENDED)
bun run migration:generate -- -n MigrationName

# Run all pending migrations
bun run migration:run

# Revert the last migration
bun run migration:revert

# Test database migrations (uses .env.test)
bun run migration:run:test
bun run migration:revert:test
bun run migration:show:test
```

### ⚠️ Critical Migration Rules

**MUST:**
- ✅ **Always use `migration:generate`** to create migrations from entities (never create manually)
- ✅ **Always backup database** before running migrations in production
- ✅ **Always review generated migrations** before running them
- ✅ **Always test migrations** in development/staging first
- ✅ **Keep entities as source of truth** - make changes to entities, then regenerate migrations

**MUST NOT:**
- ❌ **NEVER run `migration:revert` in production** - can cause data loss
- ❌ **NEVER modify existing migrations** - create new migrations instead
- ❌ **NEVER delete migration files** that have been run in production
- ❌ **NEVER create migrations manually** - always use `migration:generate`
- ❌ **NEVER run migrations without backup** in production

For detailed migration documentation, see [MIGRATIONS.md](./MIGRATIONS.md).

## Testing

This project uses **Vitest** for testing. Test files are organized in separate directories for better management:

- `tests/` - Unit and integration tests (`*.spec.ts`, `*.test.ts`)
- `tests-e2e/` - End-to-end tests (`*.e2e-spec.ts`, `*.e2e-test.ts`)

```bash
# run all unit tests
bun run test

# watch mode
bun run test:watch

# test coverage
bun run test:cov

# UI mode (interactive test runner)
bun run test:ui

# e2e tests
bun run test:e2e
```

## License

UNLICENSED

