import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Public routes, route guards & Accessibility (axe-core)', () => {
  test('loads the login page and has zero critical accessibility violations', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/login/);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations.filter((v) => v.impact === 'critical')).toEqual([]);
  });

  test('redirects unauthenticated visitors from protected routes to /login', async ({ page }) => {
    await page.goto('/gestao');
    await expect(page).toHaveURL(/\/login/);

    await page.goto('/minhas-reservas');
    await expect(page).toHaveURL(/\/login/);
  });

  test('redirects /reset-password without token back to /login', async ({ page }) => {
    await page.goto('/reset-password');
    await expect(page).toHaveURL(/\/login/);
  });

  test('renders privacy policy page without critical accessibility violations', async ({
    page,
  }) => {
    await page.goto('/privacidade');
    await expect(page).toHaveURL(/\/privacidade/);

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.filter((v) => v.impact === 'critical')).toEqual([]);
  });
});
