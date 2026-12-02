import { defineConfig, devices } from '@playwright/test';
import { ENV } from './config/env.config';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',

  /* Run test files in parallel (tests inside one file run in order) */
  fullyParallel: true,
  workers: 2,

  /* Timeouts: test = 60s, each assertion = 10s */
  timeout: ENV.timeouts.test,
  expect: { timeout: ENV.timeouts.expect },

  /* The target is a shared public demo site, so allow one retry for network hiccups */
  retries: 1,
  forbidOnly: !!process.env.CI,

  /* Screenshots / videos / traces land here */
  outputDir: 'reports/test-results',

  /* Reporters: console list + HTML report + custom JSON (used to fill the Excel sheet) */
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html-report', open: 'never' }],
    ['./utils/resultsReporter.ts', { outputFile: 'reports/results.json' }],
  ],

  use: {
    baseURL: ENV.baseURL,
    testIdAttribute: 'data-testid', // the site exposes data-testid on the contact form
    headless: true,
    actionTimeout: ENV.timeouts.action,
    navigationTimeout: ENV.timeouts.navigation,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  /* One browser keeps the Excel mapping 1 test = 1 row. Uncomment others to cross-browser test. */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    // { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    // { name: 'webkit',  use: { ...devices['Desktop Safari'] } },
  ],
});
