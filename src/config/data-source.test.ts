import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load .env.test file for test database migrations
config({ path: resolve(process.cwd(), '.env.test') });

// Safety check: Abort if database name doesn't contain "test"
const dbName = process.env.DB_DATABASE;
if (!dbName || !dbName.toLowerCase().includes('test')) {
  console.error('\n❌ SAFETY CHECK FAILED: Database name must contain "test"');
  console.error(`   Current DB_DATABASE: ${dbName || 'undefined'}`);
  console.error('   Test migrations require a test database to prevent accidental data loss.');
  console.error('   Please ensure .env.test has DB_DATABASE containing "test"\n');
  process.exit(1);
}

export const TestDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_DATABASE || 'lumina_unittest',
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: false, // Always false for migrations - use migrations instead
  logging: true, // Enable logging for test migrations
});

