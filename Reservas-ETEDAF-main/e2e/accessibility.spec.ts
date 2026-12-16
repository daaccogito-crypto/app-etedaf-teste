import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Login page E2E & Accessibility', () => {
  test('loads the login page and runs axe-core accessibility audit', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/login/);

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(
      accessibilityScanResults.violations.filter((v) => v.impact === 'critical')
    ).toEqual([]);
  });
});
