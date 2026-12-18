import { create } from 'zustand';

/**
 * Клиентское хранилище Zustand.
 * Создаётся один раз на уровне модуля (не пересоздаётся при рендере).
 * Содержит только клиентское состояние (настройки и фильтры), без дублирования ответов API.
 */
export const useSleepPrefsStore = create((set) => ({
  targetHours: 8,
  minQuality: 1,
  searchQuery: '',
  selectedSessionId: null,
  apiMode: 'normal',

  setTargetHours: (hours) => set({ targetHours: hours }),
  setMinQuality: (quality) => set({ minQuality: quality }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedSessionId: (id) => set({ selectedSessionId: id }),
  setApiMode: (mode) => set({ apiMode: mode }),
  resetFilters: () => set({ minQuality: 1, searchQuery: '' }),
}));
