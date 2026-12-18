import type {
  BadgeTone,
  QualityLabelsMap,
  SleepQuality,
  SleepSummaryItem,
} from '@/types/sleep';

export const QUALITY_LABELS: QualityLabelsMap = {
  1: 'Очень плохо',
  2: 'Плохо',
  3: 'Нормально',
  4: 'Хорошо',
  5: 'Отлично',
};

export interface SleepStatsSummary {
  totalCount: number;
  avgDuration: number;
  avgQuality: number;
  goalMetCount: number;
}

export function getQualityTone(quality: SleepQuality): BadgeTone {
  if (quality >= 4) return 'success';
  if (quality === 3) return 'warning';
  return 'danger';
}

export function calculateDurationHours(bedTime: string, wakeTime: string): number {
  const bedParts = bedTime.split(':');
  const wakeParts = wakeTime.split(':');

  // С включённым noUncheckedIndexedAccess проверяем каждый индекс на undefined
  const bhStr = bedParts[0];
  const bmStr = bedParts[1];
  const whStr = wakeParts[0];
  const wmStr = wakeParts[1];

  if (
    bhStr === undefined ||
    bmStr === undefined ||
    whStr === undefined ||
    wmStr === undefined
  ) {
    return 0;
  }

  const bh = Number(bhStr);
  const bm = Number(bmStr);
  const wh = Number(whStr);
  const wm = Number(wmStr);

  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) {
    return 0;
  }

  const bedMinutes = bh * 60 + bm;
  let wakeMinutes = wh * 60 + wm;
  if (wakeMinutes <= bedMinutes) {
    wakeMinutes += 24 * 60;
  }
  return Number(((wakeMinutes - bedMinutes) / 60).toFixed(1));
}

export function calculateSleepSummary(
  sessions: readonly SleepSummaryItem[],
  targetHours: number
): SleepStatsSummary {
  if (sessions.length === 0) {
    return {
      totalCount: 0,
      avgDuration: 0,
      avgQuality: 0,
      goalMetCount: 0,
    };
  }

  const sumDuration = sessions.reduce((acc, item) => acc + item.durationHours, 0);
  const sumQuality = sessions.reduce((acc, item) => acc + item.quality, 0);
  const goalMetCount = sessions.filter((item) => item.durationHours >= targetHours).length;

  return {
    totalCount: sessions.length,
    avgDuration: Number((sumDuration / sessions.length).toFixed(1)),
    avgQuality: Number((sumQuality / sessions.length).toFixed(1)),
    goalMetCount,
  };
}

export function parseTargetHoursInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === '') return null;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 4 || parsed > 12) {
    return null;
  }
  return parsed;
}
