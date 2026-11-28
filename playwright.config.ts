import { defineConfig, devices } from '@playwright/test'

/**
 * Browser tests (Playwright) against a local production build. They are
 * separate from the Vitest unit tests: see e2e/ and `npm run test:e2e`.
 *
 * Chromium runs every test. Firefox and WebKit run only tests tagged
 * @smoke, so the matrix stays small.
 */
// E2E_PORT and E2E_NO_BUILD let parallel local runs share one existing build.
const PORT = Number(process.env.E2E_PORT ?? 4317)
const baseURL = `http://127.0.0.1:${PORT}`
const ci = !!process.env.CI

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: ci,
  // No retries: a flaky test should fail, not pass on a second try.
  retries: 0,
  workers: ci ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },
  reporter: ci ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    locale: 'en-US',
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, grep: /@smoke/ },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, grep: /@smoke/ },
  ],
  // Builds once and serves dist/ on an isolated port. Playwright starts the
  // server and stops it when the run ends.
  webServer: {
    command: `${process.env.E2E_NO_BUILD ? '' : 'npm run build && '}npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'ignore',
    stderr: 'pipe',
  },
})
