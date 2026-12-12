import { test, expect } from '@playwright/test';

const routes = [
  ['charts', 'Charts connected to a grid'],
  ['worker', 'Worker sorting and filtering'],
  ['models', 'Tree, pivot & formulas'],
  ['controls', 'Built-in controls'], ['history', 'Editing with undo & redo'],
  ['details', 'Detail panels & row actions'], ['state', 'Save & restore grid state'],
  ['basic', 'Basic example'], ['filtering', 'Filtering & search'],
  ['selection', 'Row selection & export'], ['editing', 'Inline editing'],
  ['columns', 'Column controls'], ['grouping', 'Grouping & aggregation'],
  ['custom-cells', 'Custom cells & sparklines'], ['virtualization', 'Row virtualization'],
  ['remote', 'Remote data loading'],
];

test('home renders the package and source tabs', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('better data');
  await expect(page.getByRole('grid', { name: 'Employee directory' })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('overview-desktop.png'), fullPage: true });
  await page.getByRole('button', { name: 'View code' }).click();
  await expect(page.getByLabel('BasicExample.tsx source code')).toContainText('export default function BasicExample');
  await page.getByRole('button', { name: 'columns.tsx', exact: true }).click();
  await expect(page.getByLabel('columns.tsx source code')).toContainText('GridColumn');
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Page 2 of 4')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [id, title] of routes) {
  test(`${title} mounts without runtime errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/#/examples/${id}`);
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    await expect(page.locator('.sg-grid').first()).toBeVisible();
    if (id === 'remote') await expect(page.getByText('Olivia Rhye 1', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'View code' }).click();
    await expect(page.locator('.code-block')).toBeVisible();
    await page.getByRole('button', { name: 'Preview', exact: true }).click();
    await expect(page.locator('.sg-grid').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('search navigation, empty results, and back navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Search documentation/ }).click();
  await page.getByRole('textbox', { name: 'Search pages' }).fill('no-match-page');
  await expect(page.getByText('No pages found.', { exact: false })).toBeVisible();
  await page.getByRole('textbox', { name: 'Search pages' }).fill('editing');
  await page.getByRole('dialog').getByRole('link', { name: /Inline editing/ }).click();
  await expect(page.getByRole('heading', { name: 'Inline editing', exact: true })).toBeVisible();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('better data');
});

test('real browser filtering, editing, CSV export, and deep scrolling', async ({ page }) => {
  await page.goto('/#/examples/filtering');
  await page.getByRole('combobox', { name: 'Department', exact: true }).selectOption('Engineering');
  await page.getByLabel('Active only').check();
  await expect(page.getByText('6 rows', { exact: true })).toBeVisible();
  await page.getByLabel('Search employees').fill('Phoenix');
  await expect(page.getByText('1 rows', { exact: true })).toBeVisible();
  await page.goto('/#/examples/editing');
  await page.getByRole('gridcell', { name: '$68,000', exact: true }).dblclick();
  await page.getByRole('textbox', { name: 'Edit Salary' }).fill('-10');
  await page.getByRole('textbox', { name: 'Edit Salary' }).press('Enter');
  await expect(page.getByRole('alert')).toContainText('nonnegative');
  await page.getByRole('textbox', { name: 'Edit Salary' }).fill('92000');
  await page.getByRole('textbox', { name: 'Edit Salary' }).press('Enter');
  await expect(page.getByRole('gridcell', { name: '$92,000', exact: true })).toBeVisible();
  await page.goto('/#/examples/selection');
  await page.getByLabel('Select row 1', { exact: true }).check();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export selected to CSV' }).click();
  expect((await download).suggestedFilename()).toBe('pukal-grid-employees.csv');
  await page.goto('/#/examples/virtualization');
  await page.getByRole('combobox', { name: 'Dataset size' }).selectOption('100000');
  await page.getByRole('button', { name: 'Last row' }).click();
  await expect(page.getByRole('gridcell', { name: '100000', exact: true })).toBeVisible();
  expect(await page.locator('.sg-row').count()).toBeLessThan(30);
});

test('mobile navigation and grid stay inside the page', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath('overview-mobile.png'), fullPage: true });
  await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
  await page.getByRole('navigation', { name: 'Documentation navigation' }).getByRole('link', { name: 'Filtering & search' }).click();
  await expect(page.getByRole('heading', { name: 'Filtering & search' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open navigation', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'View code' }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({ path: testInfo.outputPath('source-mobile.png'), fullPage: true });
});

test('guide, API, and unknown URLs resolve correctly', async ({ page }) => {
  await page.goto('/#/getting-started');
  await expect(page.getByRole('heading', { name: 'Start with a few rows.' })).toBeVisible();
  await page.goto('/#/api');
  await expect(page.getByRole('heading', { name: 'The building blocks.' })).toBeVisible();
  await page.goto('/#/features');
  await expect(page.getByRole('heading', { name: 'What Pukal Grid supports.' })).toBeVisible();
  await expect(page.locator('.coverage-table tbody tr')).toHaveCount(64);
  await page.goto('/#/does-not-exist');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('chart selection filters the grid and worker search resolves', async ({page}) => {
  await page.goto('/#/examples/charts');
  await page.getByRole('button', {name: /Design:/}).first().click();
  await expect(page.getByText('Showing Design')).toBeVisible();
  await expect(page.getByRole('grid', {name: 'Chart selection results'})).toBeVisible();
  await page.goto('/#/examples/worker');
  await page.getByRole('searchbox', {name: 'Search records'}).fill('Record 19999');
  await expect(page.getByRole('status')).toContainText('1 matching rows');
  await expect(page.getByRole('gridcell', {name: 'Record 19999'})).toBeVisible();
});

test('built-in controls theme and mobile full screen work in the documentation shell', async ({page}, testInfo) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/#/examples/controls');
  await page.getByRole('button', {name: 'Toggle theme'}).click();
  await expect(page.locator('.sg-grid')).toHaveCSS('background-color', 'rgb(24, 33, 45)');
  await page.getByRole('button', {name: 'Full screen', exact: true}).click();
  const box = await page.locator('.sg-grid').boundingBox();
  expect(box?.width).toBe(390);
  expect(box?.x).toBe(0);
  await page.keyboard.press('Escape');
  await expect(page.locator('.sg-grid')).not.toHaveClass(/pg-fullscreen/);
  const gridBounds = await page.locator('.sg-grid').boundingBox();
  for (const control of await page.locator('.pg-pagination button,.pg-pagination select').all()) {
    const bounds = await control.boundingBox();
    expect(bounds!.x).toBeGreaterThanOrEqual(gridBounds!.x);
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(gridBounds!.x + gridBounds!.width);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path: testInfo.outputPath('controls-mobile-dark.png'), fullPage: true});
});
