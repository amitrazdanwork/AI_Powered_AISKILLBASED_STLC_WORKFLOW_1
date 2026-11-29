import { defineConfig } from '@playwright/test';
import path from 'path';
const { getConfig, getPaths } = require('../stlc-config.js');

// Config-driven: story, paths, env, retries all come from qa-config.json via stlc-config.js.
// A normal `npx playwright test` ALWAYS produces Test_Execution/execution-report.xlsx
// via json-reporter + globalTeardown (no JUnit, no Python, no manual steps).
const cfg = getConfig();
const paths = getPaths(cfg);
const env = cfg.environment || {};

process.env.STLC_RESULTS_PATH = paths.resultsJson;
process.env.STLC_REPORT_PATH = paths.executionReport;

export default defineConfig({
  testDir: paths.testsDir,
  fullyParallel: true,
  retries: process.env.CI ? 2 : (cfg.execution?.retries ?? 1),
  workers: cfg.execution?.workers,
  reporter: [
    ['list'],
    [path.join(__dirname, 'json-reporter.ts')],
    ['html', { outputFolder: path.join(paths.testExecutionDir, 'playwright-report') }],
  ],
  outputDir: path.join(paths.testExecutionDir, 'test-results'),
  globalTeardown: require.resolve('./generate-execution-report.js'),
  use: {
    baseURL: process.env.BASE_URL || env.baseUrl || 'https://petstore.swagger.io/v2',
    extraHTTPHeaders: {
      api_key: process.env[cfg.environment?.apiKeyEnv || 'API_KEY'] || env.defaultApiKey || '',
      'Content-Type': 'application/json',
    },
  },
  projects: [{ name: cfg.testType || 'api', testMatch: '**/*.spec.ts' }],
});