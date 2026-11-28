import { defineConfig, devices } from '@playwright/test';

/**
 * Runs against the production build in docs/ (what GitHub Pages serves).
 * `npm run test:e2e` builds first, so the tests never see a stale bundle.
 */
export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.e2e.ts',
    fullyParallel: true,
    forbidOnly: !!process.env['CI'],
    retries: process.env['CI'] ? 1 : 0,
    reporter: 'list',
    use: {
        baseURL: 'http://127.0.0.1:4173',
        trace: 'retain-on-failure',
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        command: 'node e2e/serve.mjs',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env['CI'],
    },
});
