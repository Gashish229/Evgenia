import {
  getErrorMessage,
  isSleepQuality,
  isSleepSession,
  parseSleepSessions,
} from '@/types/sleepGuards';

describe('sleepGuards (валидация внешних данных)', () => {
  const validSession = {
    id: 'sleep-1',
    date: '2026-10-10',
    bedTime: '23:00',
    wakeTime: '07:00',
    durationHours: 8,
    quality: 4,
    note: 'Хороший сон',
  };

  it('принимает корректную запись сна', () => {
    expect(isSleepSession(validSession)).toBe(true);
    expect(parseSleepSessions([validSession])).toEqual([validSession]);
  });

  it('отклоняет некорректные объекты и невалидное качество сна', () => {
    expect(isSleepQuality(5)).toBe(true);
    expect(isSleepQuality(6)).toBe(false);
    expect(isSleepSession(null)).toBe(false);
    expect(isSleepSession({ ...validSession, quality: 99 })).toBe(false);
    expect(() => parseSleepSessions('not-an-array')).toThrow();
    expect(() => parseSleepSessions([{ id: '' }])).toThrow();
  });

  it('извлекает текст ошибки из unknown', () => {
    expect(getErrorMessage(new Error('Сбой сети'))).toBe('Сбой сети');
    expect(getErrorMessage('Строковая ошибка')).toBe('Строковая ошибка');
    expect(getErrorMessage(12345)).toBe('Произошла неизвестная ошибка.');
  });
});
