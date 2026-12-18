export const QUALITY_LABELS = {
  1: 'Очень плохо',
  2: 'Плохо',
  3: 'Нормально',
  4: 'Хорошо',
  5: 'Отлично',
};

export function getQualityTone(quality) {
  if (quality >= 4) return 'success';
  if (quality === 3) return 'warning';
  return 'danger';
}

export function calculateDurationHours(bedTime, wakeTime) {
  const [bh, bm] = bedTime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  if ([bh, bm, wh, wm].some((n) => Number.isNaN(n))) return 0;

  const bedMinutes = bh * 60 + bm;
  let wakeMinutes = wh * 60 + wm;
  if (wakeMinutes <= bedMinutes) {
    wakeMinutes += 24 * 60;
  }
  return Number(((wakeMinutes - bedMinutes) / 60).toFixed(1));
}

export function calculateSleepSummary(sessions, targetHours) {
  if (!sessions.length) {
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
