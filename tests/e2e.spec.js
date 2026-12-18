import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

test.describe('SheetBuddy UI E2E', () => {
  test('loads cleanly with zero console or page errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('SheetBuddy');
    await expect(page.locator('#sb-dropzone')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('loads messy sample data, applies global & column rules, and exports Excel-Safe CSV', async ({ page }) => {
    await page.goto('/');

    // Click "Load Messy Sample Data"
    await page.click('#btn-load-sample');

    // Audit bar shows Input: 6 -> Removed: 1 -> Output: 5 (empty row removed by default rule)
    const auditBar = page.locator('#auditbar-container');
    await expect(auditBar).toBeVisible();
    await expect(auditBar).toContainText('Input: 6');
    await expect(auditBar).toContainText('Removed: 1');
    await expect(auditBar).toContainText('Output: 5');
    await expect(auditBar).toContainText('2 Formula Guarded');

    // Toggle snake_case Headers
    await page.click('[data-global-rule="snake_case_headers"]');
    await expect(page.locator('thead')).toContainText('full_name');
    await expect(page.locator('thead')).toContainText('phone_number');

    // Select email column (index 1) and deduplicate rows
    await page.selectOption('#sb-col-select', '1');
    await page.click('[data-col-action="deduplicate"]');
    await expect(auditBar).toContainText('Removed: 2');
    await expect(auditBar).toContainText('Output: 4');

    // Select phone_number column (index 3) and normalize phone
    await page.selectOption('#sb-col-select', '3');
    await page.click('[data-col-action="normalize_phone"]');
    await expect(page.locator('tbody')).toContainText('0901234567');
    await expect(page.locator('tbody')).toContainText('0912345678');

    // Export Excel-Safe CSV and verify UTF-8 BOM + neutralized formula
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('[data-export="excel-csv"]'),
    ]);
    const downloadPath = await download.path();
    const content = fs.readFileSync(downloadPath, 'utf8');
    expect(content.startsWith('\uFEFF')).toBe(true);
    expect(content).toContain("'=HYPERLINK");
  });

  test('uploads vietnamese-utf8.csv via file input and preserves diacritics', async ({ page }) => {
    await page.goto('/');

    const fixturePath = path.resolve('test-fixtures/vietnamese-utf8.csv');
    await page.setInputFiles('#sb-file-input', fixturePath);

    await expect(page.locator('#auditbar-container')).toContainText('vietnamese-utf8.csv');
    await expect(page.locator('#auditbar-container')).toContainText('Output: 4');
    await expect(page.locator('tbody')).toContainText('Nguyễn Văn An');
    await expect(page.locator('tbody')).toContainText('TP. Hồ Chí Minh');
  });
});
