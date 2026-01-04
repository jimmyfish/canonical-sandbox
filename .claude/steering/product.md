# Product Overview

## Product Description

**Lumina** is a NestJS-based backend application scaffold providing a production-ready foundation for building RESTful APIs with authentication, user management, and caching capabilities. It serves as a starting point for building scalable Node.js applications with modern best practices.

## Core Features

- **JWT Authentication System**
  - User registration and login
  - Token-based authentication with refresh token support
  - Secure password hashing using bcrypt
  - Token expiration and refresh mechanisms
  - Logout functionality with token invalidation

- **User Management**
  - Complete CRUD operations for users
  - User profile management
  - Soft delete support (deletedAt column)
  - User activation status tracking

- **Database Integration**
  - TypeORM with PostgreSQL
  - Automatic entity discovery
  - Migration-based schema management
  - Repository pattern for data access
  - Soft delete support

- **Caching & Session Management**
  - Redis integration for caching
  - Session storage capabilities
  - Global Redis module with proper lifecycle management
  - Automatic reconnection handling

- **API Validation**
  - Request validation using class-validator
  - DTO-based data transfer objects
  - Automatic validation pipe with whitelist and transform
  - Type-safe request/response handling

- **Testing Infrastructure**
  - Vitest for unit and integration tests
  - Separate E2E test configuration
  - Test coverage reporting
  - SWC-based test compilation for decorator support

## Target Use Cases

### Primary Use Cases

1. **Rapid API Development**
   - Starting point for new backend projects
   - Pre-configured authentication and user management
   - Ready-to-use module structure

2. **Production-Ready Scaffold**
   - Best practices already implemented
   - Proper error handling and validation
   - Security-first approach with JWT

3. **Learning & Reference**
   - Example of NestJS best practices
   - TypeORM integration patterns
   - Redis integration examples
   - Testing strategies with Vitest

### Specific Scenarios

- Building REST APIs that require user authentication
- Applications needing user management capabilities
- Projects requiring caching or session management
- Services that need database migrations and schema management
- Backend services that will scale with proper architecture

## Key Value Proposition

### Unique Benefits

1. **Production-Ready Foundation**
   - Security best practices implemented (JWT, bcrypt, validation)
   - Proper error handling with NestJS exceptions
   - Type-safe development with strict TypeScript

2. **Modern Technology Stack**
   - Latest NestJS framework (v10)
   - TypeORM with auto-discovery
   - Redis with reconnection strategies
   - Vitest for modern testing

3. **Developer Experience**
   - Clear project structure following domain-driven design
   - Comprehensive path aliases for clean imports
   - Migration workflow that prevents common mistakes
   - Well-documented codebase and workflows

4. **Maintainability**
   - Modular architecture with clear separation of concerns
   - Repository pattern for data access
   - Consistent naming conventions
   - Comprehensive test coverage setup

5. **Scalability**
   - Global modules for shared services (Redis, Config)
   - Feature-based module organization
   - Proper dependency injection patterns
   - Database migration support for schema evolution

### Differentiators

- **Migration-First Approach**: Entities are the source of truth, migrations are auto-generated
- **Strict Type Safety**: Full TypeScript strict mode with all safety checks enabled
- **Test Infrastructure**: Pre-configured Vitest with SWC for decorator support
- **Redis Lifecycle Management**: Proper connection handling with reconnection strategies
- **Validation Pipeline**: Global validation with automatic transformation and whitelisting
