import { test, expect } from '@playwright/test';

test('app loads and map renders', async ({ page }) => {
  const logs: string[] = [];
  const errors: string[] = [];

  // Listen for console messages
  page.on('console', msg => {
    if (msg.type() === 'log') logs.push(msg.text());
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // Navigate to the root page
  await page.goto('/');

  // Wait for the Google Map to load
  await page.locator('.google-map').waitFor();

  // Wait a bit for data to load and directions to attempt
  await page.waitForTimeout(10000);

  // Assert the map is visible
  const map = page.locator('.google-map');
  await expect(map).toBeVisible();

  // Assert points list is visible
  const list = page.locator('h2:has-text("Points List")');
  await expect(list).toBeVisible();



  // Assert no critical console errors occurred (allow warnings)
  const criticalErrors = errors.filter(e => !e.includes('deprecated') && !e.includes('Directions'));
  expect(criticalErrors).toHaveLength(0);
});