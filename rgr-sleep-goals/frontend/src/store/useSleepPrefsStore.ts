import { create } from 'zustand';
import type { ApiMode, SleepQuality } from '@/types/sleep';

export interface SleepPrefsState {
  targetHours: number;
  minQuality: SleepQuality;
  selectedSessionId: string | null;
  apiMode: ApiMode;
  setTargetHours: (hours: number) => void;
  setMinQuality: (quality: SleepQuality) => void;
  setSelectedSessionId: (id: string | null) => void;
  setApiMode: (mode: ApiMode) => void;
  resetFilters: () => void;
}

export const useSleepPrefsStore = create<SleepPrefsState>((set) => ({
  targetHours: 8,
  minQuality: 1,
  selectedSessionId: null,
  apiMode: 'normal',

  setTargetHours: (hours) => set({ targetHours: hours }),
  setMinQuality: (quality) => set({ minQuality: quality }),
  setSelectedSessionId: (id) => set({ selectedSessionId: id }),
  setApiMode: (mode) => set({ apiMode: mode }),
  resetFilters: () => set({ minQuality: 1 }),
}));
