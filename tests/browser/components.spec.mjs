import { test, expect } from '@playwright/test';
import { readdirSync } from 'node:fs';
const pages = readdirSync(new URL('../../resources/views/examples/', import.meta.url)).filter(name => name.endsWith('.html')).map(name => name.slice(0, -5));
for (const name of pages) {
    test(`${name}: renders and starts Alpine`, async ({ page }) => {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        const response = await page.goto(`/components/${name}`);
        expect(response.status()).toBe(200);
        await expect(page.locator('[data-preview]')).toBeVisible();
        await page.waitForFunction(() => window.Alpine?.version);
        await page.waitForTimeout(100);
        expect(errors).toEqual([]);
        const hasEditor = await page.locator('script[src*="/editor.js"]').count();
        expect(hasEditor).toBe(name === 'editor' ? 1 : 0);
    });
}
