import 'reflect-metadata';
import { config } from 'dotenv';
import { resolve } from 'path';
import { existsSync } from 'fs';

// Verify .env.test exists before running tests
const envTestPath = resolve(process.cwd(), '.env.test');

if (!existsSync(envTestPath)) {
  console.error('\n❌ TEST ENV FILE MISSING: .env.test must exist');
  console.error('   Unit tests require a test environment configuration file.');
  console.error('   Please create .env.test with test database configuration.\n');
  process.exit(1);
}

// Load .env.test file for test environment
config({ path: envTestPath });

// Safety check: Abort if database name doesn't contain "test"
// This prevents integration/e2e tests from running against production/development databases
const dbName = process.env.DB_DATABASE;
if (!dbName || !dbName.toLowerCase().includes('test')) {
  console.error('\n❌ SAFETY CHECK FAILED: Database name must contain "test"');
  console.error(`   Current DB_DATABASE: ${dbName || 'undefined'}`);
  console.error('   Integration/E2E tests require a test database to prevent accidental data loss.');
  console.error('   Please ensure .env.test has DB_DATABASE containing "test"\n');
  process.exit(1);
}

// Global test setup
// This file runs before each test file
// It loads test env file in priority order:
//   1. .env.{ENVIRONMENT}.test (if ENVIRONMENT or TEST_ENV is set, e.g., .env.circleci.test)
//   2. .env.local.test
//   3. .env.test
// Safety check ensures database name contains "test" to prevent accidental data loss

