export type SleepQuality = 1 | 2 | 3 | 4 | 5;
export type ApiMode = 'normal' | 'empty' | 'error';
export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger';

// Interface выбран для объектной сущности домена, допускающей расширение через extends
export interface SleepSessionBase {
  date: string;
  bedTime: string;
  wakeTime: string;
  durationHours: number;
  quality: SleepQuality;
  note: string;
}

export interface SleepSession extends SleepSessionBase {
  id: string;
}

// Type с пересечением (&) для композиции метаданных
export type AuditedSleepSession = SleepSession & {
  syncedAt: string;
};

// Утилиты типов Pick, Omit и Record на домене трекера сна
export type SleepSummaryItem = Pick<
  SleepSession,
  'id' | 'date' | 'durationHours' | 'quality'
>;
export type CreateSleepSessionDto = Omit<SleepSession, 'id'>;
export type QualityLabelsMap = Record<SleepQuality, string>;

// Union-тип статуса загрузки
export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

// Discriminated union с полем-меткой status для безопасного рендера состояний
export type SessionsViewState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'empty' }
  | { status: 'ready'; items: SleepSession[] };

export interface SleepFormDraft {
  date: string;
  bedTime: string;
  wakeTime: string;
  quality: SleepQuality;
  note: string;
}

export function assertNever(value: never): never {
  throw new Error(`Необработанный вариант состояния: ${String(value)}`);
}
