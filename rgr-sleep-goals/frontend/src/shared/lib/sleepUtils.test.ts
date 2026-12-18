import {
  calculateDurationHours,
  calculateSleepSummary,
  getQualityTone,
  parseTargetHoursInput,
} from '@shared/lib/sleepUtils';
import { toArray } from '@shared/lib/collection';

describe('sleepUtils (синхронные unit-тесты)', () => {
  describe('calculateDurationHours', () => {
    it('корректно считает сон через полночь (23:15 -> 07:15 = 8.0 ч)', () => {
      expect(calculateDurationHours('23:15', '07:15')).toBe(8);
    });

    it('корректно считает сон в пределах одного дня (01:00 -> 08:30 = 7.5 ч)', () => {
      expect(calculateDurationHours('01:00', '08:30')).toBe(7.5);
    });

    it('возвращает 0 на пустых или некорректных строках времени', () => {
      expect(calculateDurationHours('', '07:00')).toBe(0);
      expect(calculateDurationHours('invalid', '07:00')).toBe(0);
    });
  });

  describe('calculateSleepSummary', () => {
    it('считает среднюю длительность, качество и число выполненных целей', () => {
      const result = calculateSleepSummary(
        [
          { id: '1', date: '2026-10-01', durationHours: 8, quality: 5 },
          { id: '2', date: '2026-10-02', durationHours: 6, quality: 3 },
          { id: '3', date: '2026-10-03', durationHours: 8.5, quality: 4 },
        ],
        8
      );
      expect(result).toEqual({
        totalCount: 3,
        avgDuration: 7.5,
        avgQuality: 4,
        goalMetCount: 2,
      });
    });

    it('возвращает нули для пустого списка записей', () => {
      expect(calculateSleepSummary([], 8)).toEqual({
        totalCount: 0,
        avgDuration: 0,
        avgQuality: 0,
        goalMetCount: 0,
      });
    });
  });

  describe('parseTargetHoursInput и getQualityTone', () => {
    it('валидирует корректное числовое значение цели сна', () => {
      expect(parseTargetHoursInput('8.5')).toBe(8.5);
      expect(parseTargetHoursInput('4')).toBe(4);
      expect(parseTargetHoursInput('12')).toBe(12);
    });

    it('отклоняет пустой ввод, нечисла и значения вне диапазона 4..12', () => {
      expect(parseTargetHoursInput('')).toBeNull();
      expect(parseTargetHoursInput('abc')).toBeNull();
      expect(parseTargetHoursInput('2')).toBeNull();
      expect(parseTargetHoursInput('15')).toBeNull();
    });

    it('возвращает правильный тон бейджа по качеству сна', () => {
      expect(getQualityTone(5)).toBe('success');
      expect(getQualityTone(3)).toBe('warning');
      expect(getQualityTone(1)).toBe('danger');
    });

    it('toArray оборачивает одиночное значение и безопасно обрабатывает null/undefined', () => {
      expect(toArray(null)).toEqual([]);
      expect(toArray(undefined)).toEqual([]);
      expect(toArray('one')).toEqual(['one']);
      expect(toArray([1, 2])).toEqual([1, 2]);
    });
  });
});
