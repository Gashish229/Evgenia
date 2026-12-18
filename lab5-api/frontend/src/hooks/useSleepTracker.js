import { useState } from 'react';
import { calculateDurationHours } from '@shared/lib/sleepUtils';

const INITIAL_SESSIONS = [
  {
    id: 'sleep-1',
    date: '2026-10-01',
    bedTime: '23:15',
    wakeTime: '07:15',
    durationHours: 8.0,
    quality: 5,
    note: 'Быстро уснула, проснулась без будильника.',
  },
  {
    id: 'sleep-2',
    date: '2026-10-02',
    bedTime: '00:30',
    wakeTime: '07:00',
    durationHours: 6.5,
    quality: 3,
    note: 'Поздно легла после учёбы.',
  },
  {
    id: 'sleep-3',
    date: '2026-10-03',
    bedTime: '23:45',
    wakeTime: '07:30',
    durationHours: 7.8,
    quality: 4,
    note: 'Спокойный сон, проветрила комнату перед сном.',
  },
];

/**
 * Собственный хук трекера сна.
 * Отличие от обычной утилиты: использует React-хук useState, поэтому хранит
 * реактивное состояние компонента и подчиняется правилам вызова хуков.
 */
export function useSleepTracker() {
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [minQuality, setMinQuality] = useState(1);
  const [targetHours, setTargetHours] = useState(8);

  const addSession = ({ date, bedTime, wakeTime, quality, note }) => {
    const durationHours = calculateDurationHours(bedTime, wakeTime);
    const nextSession = {
      id: `sleep-${Date.now()}`,
      date,
      bedTime,
      wakeTime,
      durationHours,
      quality: Number(quality),
      note: note.trim(),
    };
    setSessions((prev) => [nextSession, ...prev]);
  };

  const deleteSession = (id) => {
    setSessions((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredSessions = sessions.filter((item) => item.quality >= minQuality);

  return {
    sessions,
    filteredSessions,
    minQuality,
    setMinQuality,
    targetHours,
    setTargetHours,
    addSession,
    deleteSession,
  };
}
