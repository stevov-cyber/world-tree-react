// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './e2e',
    testMatch: '**/*.spec.ts',
    testIgnore: ['src/**', 'node_modules/**'],
    timeout: 30000,
    retries: 1,
    use: {
        baseURL: 'http://localhost:5173',
        headless: true,
    },
    webServer: {
        command: 'npm run dev',
        port: 5173,
        reuseExistingServer: true,
    },
});