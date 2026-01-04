import { defineConfig } from 'vitest/config';
import path from 'path';
import swc from 'unplugin-swc';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.e2e-spec.ts', 'src/**/*.e2e-test.ts'],
    exclude: ['**/node_modules/**', '**/dist/**', '**/coverage/**', '**/*.spec.ts', '**/*.test.ts'],
    testTimeout: 30000,
    hookTimeout: 30000,
    setupFiles: ['./tests-e2e/setup-e2e.ts'],
    pool: 'forks', // Use forks pool to avoid issues with TypeORM entity loading
    poolOptions: {
      forks: {
        singleFork: true, // Use single fork to avoid TypeORM connection issues
      },
    },
  },
  plugins: [
    // Use SWC plugin to support TypeORM decorators (emitDecoratorMetadata)
    // esbuild doesn't support decorator metadata which TypeORM requires
    // Reference: https://github.com/aliothor/typeorm-vitest-example
    swc.vite({
      jsc: {
        transform: {
          decoratorMetadata: true,
          legacyDecorator: true,
        },
        parser: {
          syntax: 'typescript',
          decorators: true,
        },
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@common': path.resolve(__dirname, './src/common'),
      '@modules': path.resolve(__dirname, './src/modules'),
      '@config': path.resolve(__dirname, './src/config'),
      '@database': path.resolve(__dirname, './src/database'),
      '@redis': path.resolve(__dirname, './src/redis'),
    },
  },
});

