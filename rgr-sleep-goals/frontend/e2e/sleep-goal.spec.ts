import { expect, test } from '@playwright/test';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': '*',
};

test.describe('РГР — Сквозной сценарий: Персональная цель сна и долг сна', () => {
  test('пользователь обновляет цель сна на странице Аналитики и видит пересчитанный долг сна', async ({
    page,
  }) => {
    let currentSummary = {
      goal: {
        targetHours: 8,
        bedtimeTarget: '23:00',
        waketimeTarget: '07:00',
        minQualityGoal: 4,
        updatedAt: '2026-12-05T10:00:00.000Z',
      },
      analyzedNights: 4,
      totalSleepHours: 28.5,
      expectedSleepHours: 32,
      sleepDebtHours: 3.5,
      goalCompletionPercent: 89,
      qualityMetNights: 2,
      recoveryStatus: 'mild_debt',
      recommendation: 'Есть небольшой недосып (3.5 ч). Рекомендуется лечь сегодня к 23:00.',
    };

    await page.route('http://localhost:3001/api/sleep**', async (route) => {
      const url = route.request().url();
      const method = route.request().method();

      if (method === 'OPTIONS') {
        await route.fulfill({ status: 204, headers: CORS_HEADERS });
        return;
      }

      if (url.includes('/api/sleep-goal/summary') && method === 'GET') {
        await route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json',
          body: JSON.stringify(currentSummary),
        });
        return;
      }

      if (url.includes('/api/sleep-goal') && method === 'PUT') {
        const body = route.request().postDataJSON() as {
          targetHours: number;
          bedtimeTarget: string;
          waketimeTarget: string;
          minQualityGoal: number;
        };
        const expected = Number((4 * body.targetHours).toFixed(1));
        const debt = Number(Math.max(0, expected - 28.5).toFixed(1));
        currentSummary = {
          goal: {
            ...body,
            updatedAt: '2026-12-05T12:00:00.000Z',
          },
          analyzedNights: 4,
          totalSleepHours: 28.5,
          expectedSleepHours: expected,
          sleepDebtHours: debt,
          goalCompletionPercent: Math.min(100, Math.round((28.5 / expected) * 100)),
          qualityMetNights: 2,
          recoveryStatus: debt >= 5 ? 'critical_debt' : debt >= 1.5 ? 'mild_debt' : 'optimal',
          recommendation: `Накоплен заметный долг сна (${debt} ч). Ложитесь раньше ${body.bedtimeTarget}.`,
        };
        await route.fulfill({
          status: 200,
          headers: CORS_HEADERS,
          contentType: 'application/json',
          body: JSON.stringify(currentSummary),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        headers: CORS_HEADERS,
        contentType: 'application/json',
        body: JSON.stringify([
          {
            id: 'sleep-301',
            date: '2026-12-01',
            bedTime: '23:10',
            wakeTime: '07:10',
            durationHours: 8,
            quality: 5,
            note: 'Хороший сон',
          },
        ]),
      });
    });

    await page.goto('/analytics');

    await expect(page.getByTestId('sleep-debt-value')).toContainText('3.5 ч');
    await expect(page.getByText('Лёгкий недосып')).toBeVisible();

    // Обновляем цель сна до 9 часов и время отбоя 22:30
    await page.fill('#goal-target-hours', '9');
    await page.fill('#goal-bedtime', '22:30');
    await page.getByRole('button', { name: 'Сохранить цель сна' }).click();

    await expect(
      page.getByText('Персональная цель сна сохранена в БД, долг сна пересчитан.')
    ).toBeVisible();
    await expect(page.getByTestId('sleep-debt-value')).toContainText('7.5 ч');
    await expect(page.getByText('Критический долг сна')).toBeVisible();
    await expect(page.getByTestId('sleep-recommendation')).toContainText('22:30');
    await expect(page.getByText('Цель: 9 ч', { exact: true })).toBeVisible();
  });
});
