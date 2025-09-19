# Playwright Tests

This directory contains end-to-end (E2E) and unit tests using Playwright for the AI-Powered Education platform.

## Test Structure

- `home.spec.ts` - Tests for the home page and navigation
- `auth.spec.ts` - Tests for authentication flows
- `quiz.spec.ts` - Tests for quiz/exam functionality
- `user-journey.spec.ts` - Complete user journey test
- `api.spec.ts` - API tests using Playwright's request API
- `utils/` - Helper utilities for tests

## Running Tests

```bash
# Run all tests
npm test

# Run tests with UI mode
npm run test:ui

# Run tests in headed browser mode
npm run test:headed

# Run only end-to-end user journey tests
npm run test:e2e

# Run only API tests
npm run test:api
```

## Environment Variables

Create a `.env` file in the root directory based on `.env.example` with the following variables:

```
TEST_USER_EMAIL=your_test_email@example.com
TEST_USER_PASSWORD=your_test_password
```

## Debugging Tests

When tests fail, Playwright generates screenshots, videos, and traces in the `playwright-report` directory. You can view these artifacts by opening the HTML report:

```bash
npx playwright show-report
```

## Guidelines for Writing Tests

1. **Selectors**: Prefer role-based selectors (`getByRole`) or text-based selectors (`getByText`) as they're more resilient to UI changes.

2. **Test Isolation**: Each test should be independent. Avoid relying on state from other tests.

3. **Waiting**: Use `await expect(element).toBeVisible()` instead of arbitrary waits.

4. **Test Data**: Use environment variables for test credentials, never hardcode them.

5. **Assertions**: Use meaningful assertions that validate important functionality, not just presence of elements.

6. **Timeouts**: If a specific operation needs more time, use `page.waitForTimeout()` sparingly or configure custom timeouts. 