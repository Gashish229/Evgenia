# Записка по осознанной типизации (ЛР 7 — Somnia)

1. **Строгие настройки компилятора (`tsconfig.json`)**: включены `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
2. **Доменные типы (`src/types/sleep.ts`)**:
   - `interface SleepSession extends SleepSessionBase` — объектная модель записи сна, которую удобно расширять.
   - `type AuditedSleepSession = SleepSession & { syncedAt: string }` — композиция через intersection `&`.
   - `Pick<SleepSession, ...>` (`SleepSummaryItem`), `Omit<SleepSession, 'id'>` (`CreateSleepSessionDto`), `Record<SleepQuality, string>` (`QualityLabelsMap`).
3. **Discriminated union (`SessionsViewState`)**: поле-метка `status` (`loading | error | empty | ready`) разбирается через `switch` с контролем полноты `assertNever`.
4. **Проверка внешних данных (`src/types/sleepGuards.ts`)**: ответы Axios типизируются как `unknown` и валидируются функциями `isSleepSession`, `parseSleepSessions`, `parseSleepSession` без использования `as`.
5. **Свои generics**:
   - `useLocalStorage<T>` (`src/hooks/useLocalStorage.ts`) с runtime-валидатором.
   - `toArray<T>` (`src/shared/lib/collection.ts`).
6. **Компоненты `shared/ui`**: используют `ReactNode` и `ComponentProps<'button'>` без ручного дублирования стандартных HTML-атрибутов.
7. **Демонстрация намеренной ошибки компилятора на защите**:
   Если в `SleepFilterBar.tsx` передать `onMinQualityChange(6)` (число вне `SleepQuality = 1 | 2 | 3 | 4 | 5`), `npm run typecheck` выдаст:
   `TS2345: Argument of type '6' is not assignable to parameter of type 'SleepQuality'.`
