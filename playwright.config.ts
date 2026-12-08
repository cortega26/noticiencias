import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Noticiencias E2E tests.
 *
 * These tests build and serve a local production build (`dist/` via
 * `astro preview`) and gate PRs against it — never the live site. Live
 * production is checked separately and explicitly by
 * `npm run test:deploy` (scripts/post-deploy-check.js), after a deploy
 * has actually happened.
 *
 * A previous version of this file defaulted to `https://noticiencias.com`
 * and skipped starting a local server entirely in CI — meaning a CI run
 * would have silently exercised the live site instead of the build being
 * gated. Confirmed by reproducing it locally: several report-form
 * assertions written against this repo's `config.yaml` (no report
 * endpoint configured) failed when accidentally pointed at the live site,
 * which has since diverged, and passed once correctly pointed at the
 * local build.
 */
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4321';
const PREVIEW_URL = new URL(BASE_URL);
const PREVIEW_HOST = PREVIEW_URL.hostname;
const PREVIEW_PORT = PREVIEW_URL.port || '4321';

export default defineConfig({
  testDir: './tests/playwright',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // GitHub-hosted runners expose 2 cores; the previous workers:1 serialized
  // 61 tests x 2 projects (12+ min with retries). Parallelism on 2 workers
  // roughly halves wall time without stressing the single preview server
  // (the webServer is shared and browser instances are isolated per test).
  workers: process.env.CI ? 2 : undefined,
  // CI keeps retries (plan 039), so a test that only passes on retry would be
  // invisible; the JSON report feeds scripts/report-playwright-flaky.js.
  reporter: process.env.CI
    ? [['github'], ['json', { outputFile: 'reports/playwright/e2e.json' }]]
    : 'list',
  timeout: 15000,

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'mobile-375',
      use: {
        ...devices['Pixel 5'],
        viewport: { width: 375, height: devices['Pixel 5'].viewport.height },
      },
    },
    {
      name: 'desktop-1280',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Always start (or reuse, outside CI) a local preview server against the
  // current dist/ build — in CI as much as locally. There is no live-site
  // fallback here. Vite's foreground static preview lets Playwright own the
  // server lifetime; strictPort prevents silently testing another checkout.
  webServer: {
    command: `node_modules/.bin/vite preview --config vite.preview.config.mjs --outDir dist --host ${PREVIEW_HOST} --port ${PREVIEW_PORT} --strictPort`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI && !process.env.PLAYWRIGHT_BASE_URL,
    timeout: 30000,
  },
});
