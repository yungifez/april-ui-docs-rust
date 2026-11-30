import { test, expect } from '@playwright/test';

async function preview(page, name) {
    await page.goto(`/components/${name}`);
    await page.waitForFunction(() => window.Alpine?.version);
    return page.locator('[data-preview]');
}

test('accordion and collapsible toggle their regions', async ({ page }) => {
    let root = await preview(page, 'accordion');
    const trigger = root.getByRole('button', { name: 'What is April UI?' });
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(root.getByText('A component library with Tailwind styles and Alpine behavior.')).toBeVisible();
    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    root = await preview(page, 'collapsible');
    await root.getByRole('button', { name: 'Toggle details' }).click();
    await expect(root.getByText('These details can be expanded and collapsed.')).toBeVisible();
});

test('tabs respond to arrow keys and expose the active panel', async ({ page }) => {
    const root = await preview(page, 'tabs');
    await root.getByRole('tab', { name: 'Account' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(root.getByRole('tab', { name: 'Security' })).toHaveAttribute('aria-selected', 'true');
    await expect(root.getByRole('tabpanel', { name: 'Security' })).toBeVisible();
    await expect(root.getByText('Update your profile and display name.')).toBeHidden();
});

test('select submits the selected value', async ({ page }) => {
    const root = await preview(page, 'select');
    await root.getByRole('combobox').click();
    await root.getByRole('option', { name: 'Pear', exact: true }).click();
    await expect(root.locator('input[name="fruit"]')).toHaveValue('pear');
    await expect(root.getByRole('combobox')).toContainText('Pear');
});

test('combobox filters and selects options', async ({ page }) => {
    const root = await preview(page, 'combobox');
    await root.getByRole('button', { name: 'Choose a framework' }).click();
    await root.locator('[data-slot="combobox-input"]').fill('Axum');
    await root.getByRole('option', { name: 'Axum' }).click();
    await expect(root.locator('input[name="framework"]')).toHaveValue('axum');
});

test('command filters results', async ({ page }) => {
    const root = await preview(page, 'command');
    await root.getByRole('combobox').fill('Calendar');
    await expect(root.getByRole('option', { name: 'Calendar' })).toBeVisible();
    await expect(root.getByRole('option', { name: 'Search', exact: true })).toBeHidden();
});

test('dropdown supports its nested menu', async ({ page }) => {
    const root = await preview(page, 'dropdown-menu');
    await root.getByRole('button', { name: 'Open menu' }).click();
    await expect(root.getByRole('menuitem', { name: /^Profile/ })).toBeVisible();
    await root.locator('[x-ref="subTrigger"]').hover();
    await expect(root.getByRole('menuitem', { name: 'Invite by email', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
});

test('context menu opens on right-click', async ({ page }) => {
    const root = await preview(page, 'context-menu');
    await root.getByRole('button', { name: 'Right-click here' }).click({ button: 'right' });
    await expect(root.getByRole('menuitem', { name: 'Profile' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(root.getByRole('menuitem', { name: 'Profile' })).toBeHidden();
});

for (const name of ['dialog', 'sheet', 'alert-dialog']) {
    test(`${name} opens and closes`, async ({ page }) => {
        const root = await preview(page, name);
        await root.getByRole('button', { name: 'Open dialog' }).click();
        const overlay = root.getByRole(name === 'alert-dialog' ? 'alertdialog' : 'dialog');
        await expect(overlay).toBeVisible();
        await expect(overlay).toHaveAccessibleName('Edit profile');
        await overlay.getByRole('button', { name: name === 'alert-dialog' ? 'Cancel' : 'Close', exact: true }).click();
        await expect(overlay).toBeHidden();
    });
}

test('popover opens and dismisses with Escape', async ({ page }) => {
    const root = await preview(page, 'popover');
    await root.getByRole('button', { name: 'Open popover' }).click();
    await expect(root.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(root.getByRole('dialog')).toBeHidden();
});

test('calendar navigates and selects a day', async ({ page }) => {
    const root = await preview(page, 'calendar');
    await root.getByRole('button', { name: 'Next month' }).click();
    await expect(root.locator('[data-slot="calendar-caption"]')).toContainText('December');
    const day = root.getByRole('gridcell', { name: /December 15/ });
    await day.click();
    await expect(day).toHaveAttribute('aria-selected', 'true');
});

test('date picker synchronizes its form value', async ({ page }) => {
    const root = await preview(page, 'date-picker');
    await root.getByRole('button', { name: 'Pick a date' }).click();
    const day = root.locator('[role="gridcell"]:not([data-outside]):not([disabled])').first();
    await day.click();
    await expect(root.locator('input[name="date"]')).not.toHaveValue('');
});

test('data table searches, sorts, paginates and selects', async ({ page }) => {
    const root = await preview(page, 'data-table');
    await expect(root.locator('tbody tr[data-slot="data-table-row"]')).toHaveCount(2);
    await root.getByRole('button', { name: 'Next page' }).click();
    await expect(root.locator('tbody')).toContainText('Linus');
    await root.getByRole('searchbox', { name: 'Search rows' }).fill('Grace');
    await expect(root.locator('tbody tr[data-slot="data-table-row"]')).toHaveCount(1);
    await expect(root.locator('tbody')).toContainText('Grace');
    await root.getByRole('button', { name: 'Name', exact: true }).click();
    await expect(root.locator('th').filter({ hasText: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
    await root.getByRole('checkbox', { name: 'Select visible rows' }).check();
    await expect(root.locator('tr[data-slot="data-table-row"]').first()).toHaveAttribute('data-state', 'selected');
});

test('switch and carousel change state', async ({ page }) => {
    let root = await preview(page, 'switch');
    await root.locator('[data-slot="switch-thumb"]').click();
    await expect(root.locator('input[name="notifications"]')).toBeChecked();
    root = await preview(page, 'carousel');
    await root.getByRole('button', { name: 'Next slide' }).click();
    await expect(root.locator('[data-slot="carousel-track"]')).not.toHaveCSS('transform', 'none');
});

test('editor writes HTML into its hidden form field', async ({ page }) => {
    const root = await preview(page, 'editor');
    const editor = root.locator('[contenteditable="true"]');
    await editor.fill('Written in the Rust docs');
    await expect(root.locator('input[name="content"]')).toHaveValue('<p>Written in the Rust docs</p>');
});

test('sidebar collapses and expands', async ({ page }) => {
    const root = await preview(page, 'sidebar');
    const sidebar = root.locator('[data-slot="sidebar"][data-state]').first();
    await root.locator('[data-slot="sidebar-trigger"]').first().click();
    await expect(sidebar).toHaveAttribute('data-state', 'collapsed');
    await root.locator('[data-slot="sidebar-trigger"]').first().click();
    await expect(sidebar).toHaveAttribute('data-state', 'expanded');
});

test('docs navigation, themes and mobile layout work', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button');
    await page.getByRole('searchbox', { name: 'Find a component' }).fill('calendar');
    await expect(page.locator('[data-component-link]:visible')).toHaveCount(1);
    await page.locator('[data-component-link]:visible').click();
    await expect(page).toHaveURL(/components\/calendar$/);
    const wasDark = await page.locator('html').evaluate(el => el.classList.contains('dark'));
    await page.getByRole('button', { name: 'Toggle dark mode' }).click();
    await expect(page.locator('html')).toHaveClass(wasDark ? '' : 'dark');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    await expect(page.getByRole('searchbox', { name: 'Find a component' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Toggle navigation' })).toHaveAttribute('aria-expanded', 'true');
    await page.goto('/installation');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Installation');
});

test('copies the exact example source', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/components/button');
    const source = await page.locator('#example-code').textContent();
    await page.getByRole('button', { name: 'Copy code' }).click();
    await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
});

test('docs layout fits desktop and mobile in both themes', async ({ page }) => {
    await page.goto('/components/button');
    for (const [name, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
        await page.setViewportSize({ width, height });
        for (const theme of ['light', 'dark']) {
            await page.locator('html').evaluate((el, theme) => el.classList.toggle('dark', theme === 'dark'), theme);
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
            expect(overflow).toBe(false);
            await page.screenshot({ path: `/tmp/april-docs-${name}-${theme}.png`, fullPage: true });
        }
    }
});
