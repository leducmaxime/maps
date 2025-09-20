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

   // Click the button
   await page.click('button#submit');

   // Assert the button exists and is clickable
   const button = page.locator('button#submit');
   await expect(button).toBeVisible();

   // Assert no console errors occurred
   expect(errors).toHaveLength(0);
});