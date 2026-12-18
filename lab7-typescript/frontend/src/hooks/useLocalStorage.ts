import { useEffect, useState } from 'react';

/**
 * Собственный generic-хук для синхронизации значения типа T с localStorage
 * с обязательной runtime-валидацией прочитанного значения (без as).
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validator: (value: unknown) => value is T
): [T, (next: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored === null) return initialValue;
      const parsed: unknown = JSON.parse(stored);
      return validator(parsed) ? parsed : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Игнорируем недоступность localStorage (например, приватный режим)
    }
  }, [key, value]);

  return [value, setValue];
}
