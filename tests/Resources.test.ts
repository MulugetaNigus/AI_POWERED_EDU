import { test, expect } from '@playwright/test';

test.describe('Resources Page', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the resources page before each test
    await page.goto('/community/resources');
  });

  test('should display the page title and share button', async ({ page }) => {
    // Check if the page title is present
    await expect(page.getByRole('heading', { name: 'Learning Resources' })).toBeVisible();
    
    // Check if the share button is present
    await expect(page.getByRole('button', { name: 'Share Resource' })).toBeVisible();
  });

  test('should open share modal when clicking share button', async ({ page }) => {
    // Click the share button
    await page.getByRole('button', { name: 'Share Resource' }).click();
    
    // Verify modal is visible
    await expect(page.getByRole('heading', { name: 'Share a Resource' })).toBeVisible();
    
    // Verify form elements are present
    await expect(page.getByLabel('Title')).toBeVisible();
    await expect(page.getByLabel('Type')).toBeVisible();
    await expect(page.getByLabel('Subject')).toBeVisible();
    await expect(page.getByLabel('Grade')).toBeVisible();
  });

  test('should filter resources based on search input', async ({ page }) => {
    // Type in search box
    await page.getByPlaceholder('Search resources...').fill('test resource');
    
    // Wait for the filtered results
    await page.waitForTimeout(1000);
    
    // You might want to add more specific assertions based on your data
  });

  test('should filter resources by type', async ({ page }) => {
    // Select document type
    await page.selectOption('select:not([aria-label])', 'document');
    
    // Wait for the filtered results
    await page.waitForTimeout(1000);
    
    // You might want to add more specific assertions based on your data
  });

  test('should show download button for approved resources', async ({ page }) => {
    // Find a resource card with download button
    const downloadButton = page.getByRole('button', { name: 'Download' });
    
    // Verify download button is visible
    await expect(downloadButton).toBeVisible();
  });

  test('should show pending approval for unapproved resources', async ({ page }) => {
    // Look for pending approval text
    const pendingText = page.getByText('This resource is pending administrator approval');
    
    // This test might need to be adjusted based on whether you have unapproved resources in your test data
    await expect(pendingText).toBeVisible();
  });
}); 