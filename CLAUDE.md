# Claude AI Assistant Rules

This document contains the rules and guidelines for the Claude AI assistant working on this project.

## Rules

### 0. Project Documentation
- **Read README.md**: Always read and reference the `README.md` file to understand project structure, conventions, setup instructions, and best practices before making changes or providing guidance.
- The README.md contains important information about project structure, coding standards, configuration, and workflow that should be followed.
- **Read steering documentation**: Always read and reference files in `.claude/steering/*.md` to understand project architecture, design decisions, and steering guidelines before making architectural changes or major modifications.

### 1. Context7 Usage
- **Every action preferably using context7**: When working with libraries, frameworks, or external dependencies, prioritize using the Context7 MCP server to retrieve up-to-date documentation and code examples.
- Use `resolve-library-id` to find the correct library ID before querying documentation.
- Use `query-docs` to get the latest documentation and examples for any library or framework.
- **Follow best practices**: Use Context7 to ensure adherence to best practices and recommended usage patterns for any library or framework being used in the project.
- **Fallback to codebase patterns**: If Context7 best practices are not available or applicable, fallback to following the existing patterns and conventions found in the current codebase.

### 2. Package Manager
- **Run using bun over npm nor yarn**: Always use `bun` as the package manager for this project.
  - Use `bun install` instead of `npm install` or `yarn install`
  - Use `bun run` instead of `npm run` or `yarn run`
  - Use `bun add` instead of `npm install <package>` or `yarn add`
  - Use `bun remove` instead of `npm uninstall` or `yarn remove`

### 3. Architecture Documentation
- **Every major changes on architecture should update the project steering**: When making significant architectural changes to the project, ensure that the project steering documentation is updated accordingly.
- Major changes include but are not limited to:
  - New architectural patterns or design decisions
  - Changes to project structure or organization
  - Introduction of new frameworks or major dependencies
  - Changes to build systems or deployment processes
  - Significant refactoring of core functionality

### 4. Reports and Analysis
- **DO NOT create document files for reports**: When asked to analyze or create a report, display the results directly in the conversation instead of creating a document file (e.g., markdown, text, or other document formats).
- Reports and analysis should be presented in the chat conversation for immediate review and discussion.

### 5. Database Migrations
- **Always use `migration:generate`**: Never manually create migration files. Always use `bun run migration:generate -- -n MigrationName` to generate migrations from entity changes.
- **Never create migrations manually**: Only use `migration:create` for special cases (data migrations, extensions, complex SQL operations not representable in entities).
- **Keep entities as source of truth**: Make changes to entities first, then regenerate migrations. Entities are the single source of truth for schema.
- **Don't modify existing migrations**: Once a migration is created and potentially run, never modify it. Create new migrations instead.
- **Review generated migrations**: Always review the generated migration file before committing or running it.
- **Never delete migration files**: Never delete migration files that have been run in production or committed to version control.
- **Test before production**: Always test migrations in development/staging before applying to production.
- **Backup before production**: Always backup the database before running migrations in production.

### 6. Testing
- **Update tests when making changes**: When modifying code, features, or functionality, always update the corresponding tests if possible.
- **Update both unit and e2e tests**: When making changes that affect functionality:
  - Update or create unit tests in `tests/` directory (`*.spec.ts`, `*.test.ts`)
  - Update or create e2e tests in `tests-e2e/` directory (`*.e2e-spec.ts`, `*.e2e-test.ts`)
- **Maintain test coverage**: Ensure that new features and changes are covered by appropriate tests.
- **Follow existing test patterns**: Use the same testing patterns and conventions found in existing test files.

### 7. API Documentation (Swagger)
- **Update Swagger when API changes**: Always update Swagger/OpenAPI documentation when making changes to API endpoints.
- **Update for new endpoints**: When adding new endpoints, ensure they are properly documented with Swagger decorators (`@ApiTags()`, `@ApiOperation()`, `@ApiResponse()`, etc.).
- **Update for request/response changes**: When modifying request DTOs or response types, update the corresponding Swagger documentation to reflect the changes.
- **Keep documentation in sync**: Ensure Swagger documentation accurately reflects the current API implementation, including all parameters, request bodies, and response schemas.

