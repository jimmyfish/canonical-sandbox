# Technology Stack

## Architecture

**Lumina** follows a modular, domain-driven architecture built on NestJS:

- **Framework**: NestJS (v10) - Progressive Node.js framework
- **Architecture Pattern**: Modular monolith with feature-based modules
- **Design Principles**: Domain-driven design, dependency injection, separation of concerns
- **API Style**: RESTful API with JSON responses

### System Components

1. **Application Layer**: NestJS controllers and services
2. **Data Layer**: TypeORM entities and repositories
3. **Cache Layer**: Redis for caching and session management
4. **Authentication Layer**: JWT-based authentication with Passport
5. **Validation Layer**: Zod for request validation with nestjs-zod

## Backend Technology

### Core Framework & Runtime

- **Node.js**: v18 or higher
- **NestJS**: ^10.0.0
  - Modular architecture
  - Dependency injection
  - Decorator-based configuration
  - Built-in validation and exception handling

### Language & Type System

- **TypeScript**: ^5.1.3
  - Strict mode enabled (all safety checks)
  - Decorator metadata support
  - ES2021 target
  - Path aliases for clean imports

### Database & ORM

- **PostgreSQL**: v12 or higher
- **TypeORM**: ^0.3.17
  - Auto-load entities pattern
  - Migration-based schema management
  - Repository pattern
  - Soft delete support

### Caching & Session Storage

- **Redis**: v6 or higher
- **redis**: ^4.6.12 (Node.js client)
  - Global module with lifecycle management
  - Automatic reconnection strategy
  - Connection event handling

### Authentication & Security

- **JWT**: @nestjs/jwt ^10.2.0
- **Passport**: ^0.7.0 with passport-jwt ^4.0.1
- **bcrypt**: ^5.1.1 for password hashing
- **Zod**: ^4.3.5 for schema validation with type inference
- **nestjs-zod**: ^5.0.1 for NestJS integration with ZodValidationPipe

### Configuration Management

- **@nestjs/config**: ^3.1.1
  - Global configuration module
  - Environment-based configuration
  - Type-safe configuration access

## Development Environment

### Package Manager

- **Bun**: Primary package manager (not npm or yarn)
  - Use `bun install` for dependencies
  - Use `bun run` for scripts
  - Use `bun add` to add packages

### Build Tools

- **@nestjs/cli**: ^10.0.0 for NestJS CLI commands
- **ts-loader**: ^9.4.3 for TypeScript compilation
- **unplugin-swc**: ^1.5.9 for fast compilation (used in tests)

### Code Quality Tools

- **ESLint**: ^8.42.0
  - TypeScript ESLint plugin
  - Prettier integration
  - Vitest-aware configuration
- **Prettier**: ^3.0.0
  - 80-character line width
  - Single quotes
  - Trailing commas
  - Consistent formatting

### Testing Framework

- **Vitest**: ^2.0.0
  - Unit and integration tests
  - E2E test configuration
  - Coverage reporting with @vitest/coverage-v8
  - UI mode with @vitest/ui
  - SWC plugin for decorator support

## Common Commands

### Development

```bash
# Start development server with hot reload
bun run start:dev

# Start in debug mode
bun run start:debug

# Build for production
bun run build

# Start production server
bun run start:prod
```

### Testing

```bash
# Run all unit tests
bun run test

# Run tests in watch mode
bun run test:watch

# Run tests with coverage
bun run test:cov

# Run tests in UI mode
bun run test:ui

# Run E2E tests
bun run test:e2e
```

### Database Migrations

```bash
# Generate migration from entity changes (RECOMMENDED)
bun run migration:generate -- -n MigrationName

# Run all pending migrations
bun run migration:run

# Revert last migration
bun run migration:revert

# Test database migrations
bun run migration:run:test
bun run migration:revert:test
bun run migration:show:test
```

### Code Quality

```bash
# Format code with Prettier
bun run format

# Lint and fix code
bun run lint
```

## Environment Variables

### Application Configuration

```env
# Application
APP_ENV=development          # Environment (development/production)
APP_NAME="Lumina Dev"        # Application name
APP_URL="http://localhost:3000"  # Application URL
APP_PORT=3000                # Server port (default: 3000)
```

### Database Configuration

```env
# PostgreSQL
DB_HOST=localhost            # Database host
DB_PORT=5432                 # Database port
DB_USERNAME=postgres         # Database username
DB_PASSWORD=postgres         # Database password
DB_DATABASE=lumina          # Database name
```

### Redis Configuration

```env
# Redis
REDIS_HOST=localhost         # Redis host
REDIS_PORT=6379              # Redis port
REDIS_PASSWORD=              # Redis password (optional)
```

### JWT Configuration

```env
# JWT
JWT_SECRET=your-secret-key-change-in-production  # JWT secret key
JWT_EXPIRES_IN=15m          # Token expiration time
```

### Test Environment

- Uses `.env.test` file when `NODE_ENV=test`
- Test database configuration separate from development
- Redis connection optional in test environment

## Port Configuration

### Standard Ports

- **Application Server**: 3000 (configurable via `APP_PORT`)
- **PostgreSQL**: 5432 (configurable via `DB_PORT`)
- **Redis**: 6379 (configurable via `REDIS_PORT`)

### Port Configuration Notes

- All ports are configurable via environment variables
- Default ports match common development setups
- Production deployments should use environment-specific values

## TypeScript Configuration

### Key Compiler Options

- **Strict Mode**: Enabled with all safety checks
- **Target**: ES2021
- **Module**: CommonJS
- **Decorators**: Enabled with metadata
- **Path Aliases**: Configured for clean imports

### Path Aliases

```typescript
"@/*": ["src/*"]
"@common/*": ["src/common/*"]
"@modules/*": ["src/modules/*"]
"@config/*": ["src/config/*"]
"@database/*": ["src/database/*"]
"@redis/*": ["src/redis/*"]
```

## Build & Deployment

### Build Process

1. TypeScript compilation to `dist/` directory
2. Source maps generated for debugging
3. Declaration files (.d.ts) generated
4. Incremental builds supported

### Production Considerations

- Set `APP_ENV=production` for production
- Use strong `JWT_SECRET` in production
- Configure proper database credentials
- Set up Redis with authentication if needed
- Use environment-specific `.env` files
- Never commit `.env` files to version control

## Development Tools

### Required Tools

- **Node.js**: v18+
- **Bun**: Latest version (package manager)
- **PostgreSQL**: v12+ (database)
- **Redis**: v6+ (caching)

### Recommended Tools

- **Postman/Insomnia**: API testing
- **pgAdmin/DBeaver**: Database management
- **Redis CLI**: Redis management and debugging
- **VS Code**: With TypeScript and ESLint extensions
