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

  test('loads messy sample data, applies quick clean & column rules, sorts, and exports Excel-Safe CSV', async ({ page }) => {
    await page.goto('/');

    // Click "Try Sample Data"
    await page.click('#btn-load-sample');

    // Audit bar hides giant dropzone and displays plain-English summary
    const auditBar = page.locator('#auditbar-container');
    await expect(auditBar).toBeVisible();
    await expect(page.locator('#sb-dropzone')).toHaveCount(0);
    await expect(auditBar).toContainText('5 rows');
    await expect(auditBar).toContainText('1 removed');
    await expect(auditBar).toContainText('2 Excel-safe protected');

    // Toggle snake_case header switch
    await page.click('#sb-more-menu-btn');
    await page.click('[data-global-rule="snake_case_headers"]');
    await expect(page.locator('thead')).toContainText('full_name');
    await expect(page.locator('thead')).toContainText('phone_number');

    // Click column header directly to select email (index 1) and remove duplicates via Clean menu
    await page.click('[data-header-col="1"]');
    await page.click('#sb-clean-menu-btn');
    await page.click('[data-col-action="deduplicate"]');
    await expect(auditBar).toContainText('4 rows');
    await expect(auditBar).toContainText('2 removed');

    // Select phone_number column (index 3) and fix phone numbers
    await page.selectOption('#sb-col-select', '3');
    await page.click('#sb-clean-menu-btn');
    await page.click('[data-col-action="normalize_phone"]');
    await expect(page.locator('tbody')).toContainText('0901234567');
    await expect(page.locator('tbody')).toContainText('0912345678');

    // Sort first column ascending and verify header glyph changes
    await page.click('[data-sort-col="0"]');
    await expect(page.locator('[data-sort-col="0"]')).toContainText('↑');

    // Open Download dropdown and export Excel-Safe CSV
    await page.click('#sb-download-toggle');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('[data-export="excel-csv"]'),
    ]);
    const downloadPath = await download.path();
    const content = fs.readFileSync(downloadPath, 'utf8');
    expect(content.startsWith('\uFEFF')).toBe(true);
    expect(content).toContain("'=HYPERLINK");
  });

  test('uploads vietnamese-utf8.csv, preserves diacritics, and toggles EN/VI language', async ({ page }) => {
    await page.goto('/');

    const fixturePath = path.resolve('test-fixtures/vietnamese-utf8.csv');
    await page.setInputFiles('#sb-file-input', fixturePath);

    await expect(page.locator('#auditbar-container')).toContainText('vietnamese-utf8.csv');
    await expect(page.locator('#auditbar-container')).toContainText('4 rows');
    await expect(page.locator('tbody')).toContainText('Nguyễn Văn An');
    await expect(page.locator('tbody')).toContainText('TP. Hồ Chí Minh');

    // Toggle to Vietnamese
    await page.click('#btn-lang-toggle');
    await expect(page.locator('#sb-download-toggle')).toContainText('Tải xuống');
    await expect(page.locator('#toolbar-container')).toContainText('1. Làm sạch nhanh');

    // Toggle back to English
    await page.click('#btn-lang-toggle');
    await expect(page.locator('#sb-download-toggle')).toContainText('Download');
  });
});