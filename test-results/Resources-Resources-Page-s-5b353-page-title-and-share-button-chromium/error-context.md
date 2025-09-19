# Test info

- Name: Resources Page >> should display the page title and share button
- Location: D:\FinPro\AI_POWERED_EDU\tests\Resources.test.ts:9:3

# Error details

```
Error: Timed out 5000ms waiting for expect(locator).toBeVisible()

Locator: getByRole('heading', { name: 'Learning Resources' })
Expected: visible
Received: <element(s) not found>
Call log:
  - expect.toBeVisible with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Learning Resources' })

    at D:\FinPro\AI_POWERED_EDU\tests\Resources.test.ts:11:77
```

# Page snapshot

```yaml
- img "404 Illustration"
- paragraph: Oops! Page not found.
- paragraph: The page you're looking for doesn't exist or has been moved.
- link "Back to Home":
  - /url: /
- iframe
- iframe
```

# Test source

```ts
   1 | import { test, expect } from '@playwright/test';
   2 |
   3 | test.describe('Resources Page', () => {
   4 |   test.beforeEach(async ({ page }) => {
   5 |     // Navigate to the resources page before each test
   6 |     await page.goto('/community/resources');
   7 |   });
   8 |
   9 |   test('should display the page title and share button', async ({ page }) => {
  10 |     // Check if the page title is present
> 11 |     await expect(page.getByRole('heading', { name: 'Learning Resources' })).toBeVisible();
     |                                                                             ^ Error: Timed out 5000ms waiting for expect(locator).toBeVisible()
  12 |     
  13 |     // Check if the share button is present
  14 |     await expect(page.getByRole('button', { name: 'Share Resource' })).toBeVisible();
  15 |   });
  16 |
  17 |   test('should open share modal when clicking share button', async ({ page }) => {
  18 |     // Click the share button
  19 |     await page.getByRole('button', { name: 'Share Resource' }).click();
  20 |     
  21 |     // Verify modal is visible
  22 |     await expect(page.getByRole('heading', { name: 'Share a Resource' })).toBeVisible();
  23 |     
  24 |     // Verify form elements are present
  25 |     await expect(page.getByLabel('Title')).toBeVisible();
  26 |     await expect(page.getByLabel('Type')).toBeVisible();
  27 |     await expect(page.getByLabel('Subject')).toBeVisible();
  28 |     await expect(page.getByLabel('Grade')).toBeVisible();
  29 |   });
  30 |
  31 |   test('should filter resources based on search input', async ({ page }) => {
  32 |     // Type in search box
  33 |     await page.getByPlaceholder('Search resources...').fill('test resource');
  34 |     
  35 |     // Wait for the filtered results
  36 |     await page.waitForTimeout(1000);
  37 |     
  38 |     // You might want to add more specific assertions based on your data
  39 |   });
  40 |
  41 |   test('should filter resources by type', async ({ page }) => {
  42 |     // Select document type
  43 |     await page.selectOption('select:not([aria-label])', 'document');
  44 |     
  45 |     // Wait for the filtered results
  46 |     await page.waitForTimeout(1000);
  47 |     
  48 |     // You might want to add more specific assertions based on your data
  49 |   });
  50 |
  51 |   test('should show download button for approved resources', async ({ page }) => {
  52 |     // Find a resource card with download button
  53 |     const downloadButton = page.getByRole('button', { name: 'Download' });
  54 |     
  55 |     // Verify download button is visible
  56 |     await expect(downloadButton).toBeVisible();
  57 |   });
  58 |
  59 |   test('should show pending approval for unapproved resources', async ({ page }) => {
  60 |     // Look for pending approval text
  61 |     const pendingText = page.getByText('This resource is pending administrator approval');
  62 |     
  63 |     // This test might need to be adjusted based on whether you have unapproved resources in your test data
  64 |     await expect(pendingText).toBeVisible();
  65 |   });
  66 | }); 
```