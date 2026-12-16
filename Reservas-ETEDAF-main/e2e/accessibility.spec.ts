import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Public routes, route guards & Accessibility (axe-core)', () => {
  test('loads the login page and has zero critical accessibility violations', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('button', { name: /entrar/i })).toBeVisible();

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();

    expect(accessibilityScanResults.violations.filter((v) => v.impact === 'critical')).toEqual([]);
  });

  test('redirects unauthenticated visitors from protected routes to /login', async ({ page }) => {
    await page.route('**/api/auth/**', (route) =>
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: '{"message":"Unauthorized"}',
      })
    );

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

test.describe('Authenticated user & admin flows (mocked API)', () => {
  test('teacher can view Minhas Reservas and is blocked from /gestao', async ({ page }) => {
    const teacherUser = {
      id: 2,
      name: 'Prof. Maria',
      email: 'maria@etedaf.edu.br',
      role: 'teacher',
      approved: 1,
    };

    await page.route('**/api/auth/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(teacherUser),
      })
    );
    await page.route('**/api/class_reservations*', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 42,
            classId: 1,
            className: 'LabMóvel',
            date: '2026-12-20',
            time: 'Aula 01, Aula 02',
            teacherId: 2,
            teacherName: 'Prof. Maria',
            subject: 'Biologia',
            classYear: '2º DG - A',
            objective: 'Microscopia',
          },
        ]),
      })
    );

    await page.goto('/home');
    await expect(page).toHaveURL(/\/home/);
    await expect(page.getByText('Minhas Reservas')).toBeVisible();
    await expect(page.getByText('Gestão')).toHaveCount(0);

    // Teacher attempting to open /gestao is redirected back to /home
    await page.goto('/gestao');
    await expect(page).toHaveURL(/\/home/);

    // Teacher opens /minhas-reservas and sees mocked reservation
    await page.goto('/minhas-reservas');
    await expect(page.getByText('LabMóvel')).toBeVisible();
    await expect(page.getByText(/Biologia/)).toBeVisible();
  });

  test('admin can access /gestao/gerenciar-salas and list rooms', async ({ page }) => {
    const adminUser = {
      id: 1,
      name: 'Coord. Carlos',
      email: 'carlos@etedaf.edu.br',
      role: 'admin',
      approved: 1,
    };

    await page.route('**/api/auth/me', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(adminUser),
      })
    );
    await page.route('**/api/salas', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { id: 1, name: 'LabMóvel' },
          { id: 2, name: 'Laboratório de Informática' },
        ]),
      })
    );

    await page.goto('/gestao/gerenciar-salas');
    await expect(page).toHaveURL(/\/gestao\/gerenciar-salas/);
    await expect(page.getByText('LabMóvel')).toBeVisible();
    await expect(page.getByText('Laboratório de Informática')).toBeVisible();
  });

  test('reset-password page with token submits new password and redirects to /login', async ({
    page,
  }) => {
    await page.route('**/api/auth/reset-password', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Senha redefinida com sucesso.' }),
      })
    );

    await page.goto('/reset-password?token=valid-e2e-reset-token');
    await expect(page).toHaveURL(/\/reset-password/);

    const inputs = page.locator('ion-input input');
    await inputs.nth(0).fill('NovaSenha123');
    await inputs.nth(1).fill('NovaSenha123');
    await page.getByRole('button', { name: /redefinir senha/i }).click();

    await expect(page).toHaveURL(/\/login/);
  });
});
