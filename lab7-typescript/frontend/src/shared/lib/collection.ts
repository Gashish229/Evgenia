function isReadonlyArray<T>(value: T | readonly T[]): value is readonly T[] {
  return Array.isArray(value);
}

/**
 * Полезный generic-хелпер: приводит одиночное значение или массив к массиву T[].
 */
export function toArray<T>(value: T | readonly T[] | null | undefined): T[] {
  if (value === null || value === undefined) {
    return [];
  }
  return isReadonlyArray(value) ? [...value] : [value];
}
