import { test, expect } from '@playwright/test';

test('should display resources and open share modal', async ({ page }) => {
  // Replace with your local dev server URL
  await page.goto('http://localhost:5173/resources');

  // Check for the page title
  await expect(page.locator('text=Learning Resources')).toBeVisible();

  // Open the share modal
  await page.click('text=Share Resource');
  await expect(page.locator('text=Share a Resource')).toBeVisible();

  // Fill the form (example)
  await page.fill('input#title', 'Test Resource');
  await page.fill('input#subject', 'Mathematics');
  await page.selectOption('select#grade', '6');
  await page.selectOption('select#type', 'document');
  // You can use setInputFiles to upload a file if needed

  // Close the modal
  await page.click('button:has-text("Cancel")');
});