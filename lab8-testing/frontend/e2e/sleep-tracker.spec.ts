import { expect, test } from '@playwright/test';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': '*',
};

test.describe('Somnia — E2E сценарии трекера сна', () => {
  test('загрузка списка, добавление новой записи сна и её удаление', async ({ page }) => {
    const mockSessions = [
      {
        id: 'sleep-1',
        date: '2026-10-10',
        bedTime: '23:00',
        wakeTime: '07:00',
        durationHours: 8,
        quality: 5,
        note: 'Начальная запись',
      },
    ];

    await page.route('http://localhost:3001/api/sleep**', async (route) => {
      const method = route.request().method();
      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: CORS_HEADERS });
        return;
      }
      if (method === 'GET') {
        await route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json',
          body: JSON.stringify(mockSessions),
        });
        return;
      }
      if (method === 'POST') {
        const body = route.request().postDataJSON() as Record<string, unknown>;
        const created = { id: 'sleep-new', ...body };
        mockSessions.unshift(created as (typeof mockSessions)[number]);
        await route.fulfill({
          status: 201,
          headers: CORS_HEADERS,
          contentType: 'application/json',
          body: JSON.stringify(created),
        });
        return;
      }
      if (method === 'DELETE') {
        const id = route.request().url().split('/').pop();
        const idx = mockSessions.findIndex((s) => s.id === id);
        if (idx >= 0) mockSessions.splice(idx, 1);
        await route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json',
          body: JSON.stringify({ deletedId: id }),
        });
      }
    });

    await page.goto('/');
    await expect(page.getByText('Начальная запись')).toBeVisible();

    // Добавляем новую запись через форму
    await page.fill('#sleep-date', '2026-10-20');
    await page.fill('#bed-time', '22:30');
    await page.fill('#wake-time', '07:00');
    await page.selectOption('#sleep-quality', '4');
    await page.fill('#sleep-note', 'E2E проверочная ночь');
    await page.getByRole('button', { name: 'Сохранить ночь' }).click();

    await expect(page.getByText('E2E проверочная ночь')).toBeVisible();

    // Удаляем добавленную запись
    const createdCard = page.locator('article.sleep-item', { hasText: 'E2E проверочная ночь' });
    await createdCard.getByRole('button', { name: 'Удалить' }).click();
    await expect(page.getByText('E2E проверочная ночь')).toHaveCount(0);
  });

  test('изменение цели сна на странице Настройки синхронизируется с шапкой', async ({ page }) => {
    await page.route('http://localhost:3001/api/sleep**', async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: CORS_HEADERS });
        return;
      }
      await route.fulfill({
        status: 200,
        headers: CORS_HEADERS,
        contentType: 'application/json',
        body: JSON.stringify([]),
      });
    });

    await page.goto('/');
    await page.getByRole('link', { name: 'Настройки' }).click();
    await expect(page).toHaveURL(/\/settings$/);

    await page.fill('#settings-target', '9');
    await expect(page.getByText('Цель: 9 ч', { exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Дневник сна' }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByText('Цель: 9 ч', { exact: true })).toBeVisible();
  });
});
