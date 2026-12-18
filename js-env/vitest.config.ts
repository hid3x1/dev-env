import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'json-summary', 'html'],
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      exclude: ['src/**/*.d.ts'],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
    typecheck: {
      tsconfig: './tsconfig.json',
    },
    setupFiles: ['./tests/setup.ts'],
    passWithNoTests: true,
    projects: [
      {
        resolve: {
          alias: { '@/': path.resolve(import.meta.dirname, 'src') + '/' },
        },
        test: {
          name: 'unit',
          include: ['tests/unit/**/*.test.ts', 'scripts/**/*.test.ts'],
          environment: 'node',
          env: { TZ: 'UTC' },
        },
      },
      {
        resolve: {
          alias: { '@/': path.resolve(import.meta.dirname, 'src') + '/' },
        },
        test: {
          name: 'browser',
          include: ['tests/browser/**/*.test.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        resolve: {
          alias: { '@/': path.resolve(import.meta.dirname, 'src') + '/' },
        },
        test: {
          name: 'integration',
          include: ['tests/integration/**/*.test.ts'],
        },
      },
    ],
  },
});
