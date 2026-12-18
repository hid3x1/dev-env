import { defineConfig, devices } from '@playwright/test';
import packageJson from './package.json' with { type: 'json' };

const PORT = 3000;

// The template ships with an empty `dev` script; start the server only once a project defines one.
const hasDevServer = packageJson.scripts.dev !== '';
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: '**/*.e2e.test.ts',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  // Locally, leave `workers` unset so Playwright picks it from the CPU count.
  ...(isCI && { workers: 1 }),
  reporter: isCI ? 'github' : 'list',
  outputDir: './tests/e2e/.results',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    locale: 'ja-JP',
    timezoneId: 'Asia/Tokyo',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  ...(hasDevServer && {
    webServer: {
      command: `pnpm dev --port ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: !isCI,
      timeout: 120 * 1000,
      stdout: 'pipe',
      stderr: 'pipe',
    },
  }),
  expect: {
    timeout: 10_000,
  },
  snapshotDir: './tests/e2e/__snapshots__',
  updateSnapshots: 'missing',
});
