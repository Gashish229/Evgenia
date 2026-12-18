import { BadRequestException } from '@nestjs/common';
import { SleepGoalService } from './sleep-goal.service';
import type { SleepGoalRepository } from './sleep-goal.repository';
import type { SleepRepository } from '../sleep/sleep.repository';

describe('SleepGoalService (изолированные unit-тесты сервиса бэкенда)', () => {
  const mockGoalRepo = {
    getGoal: jest.fn(),
    upsertGoal: jest.fn(),
  } as unknown as SleepGoalRepository;

  const mockSleepRepo = {
    findAll: jest.fn(),
  } as unknown as SleepRepository;

  const service = new SleepGoalService(mockGoalRepo, mockSleepRepo);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('сохраняет валидную цель в БД и возвращает пересчитанный долг сна', () => {
    const savedGoal = {
      targetHours: 9,
      bedtimeTarget: '22:30',
      waketimeTarget: '07:30',
      minQualityGoal: 4 as const,
      updatedAt: '2026-12-05T12:00:00.000Z',
    };
    (mockGoalRepo.upsertGoal as jest.Mock).mockReturnValue(savedGoal);
    (mockSleepRepo.findAll as jest.Mock).mockReturnValue([
      {
        id: 'sleep-1',
        date: '2026-12-04',
        bedTime: '23:30',
        wakeTime: '07:00',
        durationHours: 7.5,
        quality: 4,
        note: '',
      },
    ]);

    const result = service.updateGoal({
      targetHours: 9,
      bedtimeTarget: '22:30',
      waketimeTarget: '07:30',
      minQualityGoal: 4,
    });

    expect(mockGoalRepo.upsertGoal).toHaveBeenCalledTimes(1);
    expect(result.goal.targetHours).toBe(9);
    expect(result.sleepDebtHours).toBe(1.5);
    expect(result.recoveryStatus).toBe('mild_debt');
  });

  it('выбрасывает BadRequestException (HTTP 400) при недопустимых параметрах цели', () => {
    expect(() =>
      service.updateGoal({
        targetHours: 2,
        bedtimeTarget: '99:99',
        waketimeTarget: '07:00',
        minQualityGoal: 10,
      })
    ).toThrow(BadRequestException);
    expect(mockGoalRepo.upsertGoal).not.toHaveBeenCalled();
  });
});
