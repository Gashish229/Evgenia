import { httpClient } from '@shared/api/httpClient';
import { fetchSleepGoalSummary, updateSleepGoal } from '@api/sleepGoalApi';

jest.mock('@shared/api/httpClient', () => ({
  httpClient: {
    get: jest.fn(),
    put: jest.fn(),
  },
}));

const mockedGet = jest.mocked(httpClient.get);
const mockedPut = jest.mocked(httpClient.put);

describe('sleepGoalApi (асинхронные unit-тесты API цели сна)', () => {
  const sampleSummary = {
    goal: {
      targetHours: 8.5,
      bedtimeTarget: '22:30',
      waketimeTarget: '07:00',
      minQualityGoal: 4 as const,
      updatedAt: '2026-12-05T10:00:00.000Z',
    },
    analyzedNights: 4,
    totalSleepHours: 28.5,
    expectedSleepHours: 34,
    sleepDebtHours: 5.5,
    goalCompletionPercent: 84,
    qualityMetNights: 2,
    recoveryStatus: 'critical_debt' as const,
    recommendation: 'Накоплен заметный долг сна (5.5 ч).',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetchSleepGoalSummary загружает и валидирует сводку цели и долга сна', async () => {
    mockedGet.mockResolvedValueOnce({ data: sampleSummary });

    const data = await fetchSleepGoalSummary();
    expect(mockedGet).toHaveBeenCalledWith('/sleep-goal/summary');
    expect(data).toEqual(sampleSummary);
  });

  it('updateSleepGoal отправляет PUT и возвращает обновлённую сводку', async () => {
    mockedPut.mockResolvedValueOnce({ data: sampleSummary });

    const payload = {
      targetHours: 8.5,
      bedtimeTarget: '22:30',
      waketimeTarget: '07:00',
      minQualityGoal: 4 as const,
    };
    const data = await updateSleepGoal(payload);
    expect(mockedPut).toHaveBeenCalledWith('/sleep-goal', payload);
    expect(data.sleepDebtHours).toBe(5.5);
  });

  it('выбрасывает ошибку при некорректном ответе сервера', async () => {
    mockedGet.mockResolvedValueOnce({ data: { broken: true } });
    await expect(fetchSleepGoalSummary()).rejects.toThrow(
      'Сервер вернул некорректный формат сводки цели и долга сна.'
    );
  });
});
