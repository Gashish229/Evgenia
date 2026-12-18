export type SleepQuality = 1 | 2 | 3 | 4 | 5;

export interface SleepSessionEntity {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  durationHours: number;
  quality: SleepQuality;
  note: string;
}

export type CreateOrReplaceSleepDto = Omit<SleepSessionEntity, 'id'>;
export type PatchSleepDto = Partial<CreateOrReplaceSleepDto>;
