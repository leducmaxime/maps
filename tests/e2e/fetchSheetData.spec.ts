import { test, expect } from '@playwright/test';

test('fetchSheetData returns GPS coordinates', async ({ page }) => {
  // Navigate to the app
  await page.goto('/');

  // Wait for the map to load
  await page.locator('.google-map').waitFor();

  // Get the coordinates from the Map component by checking the markers
  const markers = page.locator('.google-map [aria-label*="marker"]');

  // Wait a bit for data to load
  await page.waitForTimeout(3000);

  // Check if markers exist (indicating GPS coordinates were loaded)
  const markerCount = await markers.count();
  console.log(`Found ${markerCount} markers`);

  // The test should pass if we have at least 3 markers (the GPS points)
  expect(markerCount).toBeGreaterThanOrEqual(3);
});