import type { SleepQuality, SleepSession } from '@/types/sleep';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isSleepQuality(value: unknown): value is SleepQuality {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5;
}

/**
 * Type guard для проверки данных, приходящих из внешнего API как unknown (без приведения as).
 */
export function isSleepSession(value: unknown): value is SleepSession {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === 'string' &&
    value.id.length > 0 &&
    typeof value.date === 'string' &&
    typeof value.bedTime === 'string' &&
    typeof value.wakeTime === 'string' &&
    typeof value.durationHours === 'number' &&
    Number.isFinite(value.durationHours) &&
    isSleepQuality(value.quality) &&
    typeof value.note === 'string'
  );
}

export function parseSleepSession(raw: unknown): SleepSession {
  if (!isSleepSession(raw)) {
    throw new Error('Некорректный формат записи сна, полученный от сервера.');
  }
  return raw;
}

export function parseSleepSessions(raw: unknown): SleepSession[] {
  if (!Array.isArray(raw)) {
    throw new Error('Сервер вернул некорректный список записей сна (ожидался массив).');
  }
  const result: SleepSession[] = [];
  for (const item of raw) {
    if (!isSleepSession(item)) {
      throw new Error('Одна из записей сна от сервера не соответствует схеме.');
    }
    result.push(item);
  }
  return result;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === 'string') return error;
  return 'Произошла неизвестная ошибка.';
}
