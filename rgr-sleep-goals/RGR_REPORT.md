# Отчёт по расчётно-графической работе

**Тема:** Реализация нового сквозного функционала в проекте «Somnia — Трекер сна»  
**Новый функционал:** «Персональная цель сна и расчёт недельного долга сна (Sleep Goal & Sleep Debt)»  
**Стек:** React 19, TypeScript (strict), TanStack Query, Zustand, React Router, Axios, NestJS, SQLite (`node:sqlite`), Jest, Playwright.

---

## 1. Требования

### 1.1. Бизнес-требования (что должен иметь возможность сделать пользователь)
1. Просматривать свою текущую персональную цель сна (целевую длительность в часах, желаемое время отхода ко сну и пробуждения, минимальный целевой балл качества сна от 1 до 5).
2. Изменять и сохранять параметры персональной цели сна в интерфейсе на странице «Аналитика» (`/analytics`).
3. Получать автоматически рассчитанную сводку за последние 7 ночей:
   - накопленный **долг сна** в часах (разница между плановой и фактической длительностью сна, не ниже 0);
   - процент выполнения цели;
   - количество ночей, соответствующих целевому качеству;
   - статус восстановления: «Оптимальное восстановление» (`optimal`), «Лёгкий недосып» (`mild_debt`) или «Критический долг сна» (`critical_debt`);
   - персональную текстовую рекомендацию с учётом желаемого времени отбоя.
4. Видеть обновлённую цель и пересчитанный долг сна мгновенно без перезагрузки страницы, а также синхронно в шапке приложения (`Header`).

### 1.2. Системные требования (как должна работать система внутри)
1. **Валидация и отправка запроса на фронтенде:** при отправке формы в `SleepGoalPanel` функция `validateSleepGoalForm` проверяет диапазон длительности (`4..12` ч), формат времени (`ЧЧ:ММ`) и оценку качества (`1..5`). При успешной проверке TanStack Query мутация (`useUpdateSleepGoalMutation`) блокирует кнопку отправки и выполняет HTTP-запрос `PUT /api/sleep-goal` через единый Axios-клиент (`httpClient`).
2. **Обработка на бэкенде (NestJS):** `SleepGoalController` принимает тело запроса и передаёт его в `SleepGoalService.updateGoal()`. Сервис валидирует DTO (при нарушении правил возвращает **HTTP 400** с подробным русским описанием, что исправить), сохраняет/обновляет запись в таблице `sleep_goals` БД SQLite через `SleepGoalRepository.upsertGoal()`, запрашивает последние записи сна из таблицы `sleep_sessions` через `SleepRepository.findAll()` и вычисляет объект `SleepDebtSummary` с помощью чистой функции `calculateSleepDebtSummary`.
3. **Возврат ответа, кеширование и отображение:** бэкенд возвращает **HTTP 200** с JSON-объектом `SleepDebtSummary`. На фронтенде `sleepGoalApi.ts` проверяет ответ как `unknown` через type guard `parseSleepDebtSummary` (без небезопасного приведения `as`). Мутация обновляет и инвалидирует кеш `['sleep-goal-summary']` (а при создании/изменении/удалении записей сна в `useSleepQueries.ts` также инвалидируется `['sleep-goal-summary']`). Компонент `SleepGoalPanel` перерисовывает карточку долга сна, бейдж статуса, рекомендацию и синхронизирует `targetHours` в Zustand-хранилище.

---

## 2. Схема работы

```mermaid
flowchart LR
    U["1. Пользователь<br/>Меняет цель сна в форме<br/>и нажимает «Сохранить»"]
    FE["2. Фронтенд (React)<br/>SleepGoalPanel → validateSleepGoalForm<br/>TanStack Mutation + Axios<br/>PUT /api/sleep-goal"]
    BE["3. Бэкенд (NestJS)<br/>SleepGoalController → SleepGoalService<br/>Валидация DTO (400 / 200)<br/>calculateSleepDebtSummary"]
    DB[("4. БД SQLite<br/>UPSERT sleep_goals<br/>SELECT sleep_sessions")]
    RES["5. Ответ HTTP 200<br/>SleepDebtSummary<br/>(долг сна, %, статус, совет)"]
    UI["6. Кеш и отображение<br/>parseSleepDebtSummary (guard)<br/>setQueryData + invalidateQueries<br/>Обновление карточки и Header"]

    U --> FE --> BE --> DB --> BE --> RES --> UI
```

---

## 3. Архитектура бэкенда и фронтенда

### Бэкенд (`rgr-sleep-goals/backend/src/`)
| Компонент | Файл | Ответственность и взаимодействие |
|---|---|---|
| База данных SQLite | `database/sqlite.service.ts` | Открывает файловую БД `sleep_tracker_rgr.sqlite`, создаёт таблицы `sleep_sessions` и `sleep_goals`, заполняет начальные данные. |
| Репозиторий целей | `sleep-goal/sleep-goal.repository.ts` | Чтение (`SELECT`) и сохранение/обновление (`INSERT ... ON CONFLICT DO UPDATE`) цели сна в таблице `sleep_goals`. |
| Калькулятор долга сна | `sleep-goal/sleep-goal.calculator.ts` | Чистая бизнес-логика: расчёт недельного долга сна, процента выполнения, статуса восстановления (`optimal` / `mild_debt` / `critical_debt`) и рекомендации. |
| Сервис целей | `sleep-goal/sleep-goal.service.ts` | Валидация входного DTO (HTTP 400), координация `SleepGoalRepository` и `SleepRepository`, вызов калькулятора. |
| REST-контроллер | `sleep-goal/sleep-goal.controller.ts` | Эндпоинты `GET /api/sleep-goal`, `GET /api/sleep-goal/summary`, `PUT /api/sleep-goal`. |
| Глобальный фильтр ошибок | `common/all-exceptions.filter.ts` | Форматирует HTTP 400 с подсказками и скрывает технические детали при HTTP 500. |

### Фронтенд (`rgr-sleep-goals/frontend/src/`)
| Компонент | Файл | Ответственность и взаимодействие |
|---|---|---|
| Типы и type guards | `types/sleepGoal.ts` | Интерфейсы `SleepGoal`, `SleepDebtSummary`, словарь `RECOVERY_STATUS_META`, runtime-валидатор `parseSleepDebtSummary`. |
| Утилиты цели | `shared/lib/sleepGoalUtils.ts` | Форматирование долга сна (`formatSleepDebt`) и клиентская валидация формы (`validateSleepGoalForm`). |
| API-модуль | `api/sleepGoalApi.ts` | Запросы `fetchSleepGoalSummary()` и `updateSleepGoal()` поверх единого Axios-клиента `httpClient`. |
| Query/Mutation хуки | `hooks/useSleepGoalQueries.ts` | Кеширование сводки (`staleTime: 30_000`), обновление и инвалидация кеша после `PUT /api/sleep-goal`. |
| UI-панель цели и долга | `components/SleepGoalPanel.tsx` | Форма редактирования цели сна, обработка состояний загрузки/ошибки, отображение долга сна и рекомендации на странице `AnalyticsPage.tsx`. |

---

## 4. Тестирование

### 4.1. E2E-тест-кейсы (Playwright)

#### Тест-кейс 1: Изменение персональной цели сна и пересчёт долга сна (`frontend/e2e/sleep-goal.spec.ts`)
- **Начальные условия:** открыта страница `/analytics`. Перехваченный API возвращает 4 записи сна суммарно на `28.5` ч и цель `8` ч/ночь (отбой `23:00`). В интерфейсе отображается долг сна `−3.5 ч недосыпа` и бейдж «Лёгкий недосып».
- **Шаги пользователя:**
  1. Проверить отображение начального долга (`3.5 ч`) и статуса «Лёгкий недосып».
  2. Изменить поле «Целевая длительность сна» (`#goal-target-hours`) на `9`.
  3. Изменить поле «Желаемый отбой» (`#goal-bedtime`) на `22:30`.
  4. Нажать кнопку «Сохранить цель сна».
- **Ожидаемый результат в интерфейсе:**
  - Появляется сообщение «Персональная цель сна сохранена в БД, долг сна пересчитан.»;
  - Значение долга сна обновляется на `−7.5 ч недосыпа`;
  - Бейдж статуса меняется на «Критический долг сна»;
  - Текст рекомендации содержит новое время отбоя `22:30`;
  - В шапке сайта (`Header`) бейдж цели обновляется на `Цель: 9 ч`.

#### Тест-кейс 2: Добавление и удаление записи сна (`frontend/e2e/sleep-tracker.spec.ts`)
- **Начальные условия:** открыта главная страница `/`, API возвращает 1 начальную запись сна («Начальная запись»).
- **Шаги пользователя:** заполнить дату, время отбоя/подъёма, оценку `4`, заметку «E2E проверочная ночь», нажать «Сохранить ночь», затем нажать «Удалить» на созданной карточке.
- **Ожидаемый результат в интерфейсе:** новая карточка появляется в списке, а после нажатия «Удалить» исчезает со страницы.

#### Тест-кейс 3: Синхронизация цели сна между страницами (`frontend/e2e/sleep-tracker.spec.ts`)
- **Начальные условия:** открыта главная страница `/`.
- **Шаги пользователя:** перейти по ссылке «Настройки» (`/settings`), ввести цель `9`, вернуться на «Дневник сна» (`/`).
- **Ожидаемый результат в интерфейсе:** бейдж `Цель: 9 ч` в шапке обновляется сразу и сохраняется после перехода на главную страницу.

### 4.2. Unit-тесты по доменным областям

| Доменная область | Путь к файлу | Какие правила и случаи проверяют тесты |
|---|---|---|
| **Бэкенд · Расчёт долга сна** | `rgr-sleep-goals/backend/src/sleep-goal/sleep-goal.calculator.spec.ts` | Пустой список ночей (`optimal`, 0 ч), выполнение нормы сна, умеренный недосып (`mild_debt`, 1.5–5 ч), критический долг сна (`critical_debt`, ≥ 5 ч) и генерация рекомендации. |
| **Бэкенд · Сервис цели сна** | `rgr-sleep-goals/backend/src/sleep-goal/sleep-goal.service.spec.ts` | Изолированное тестирование с моками репозиториев: сохранение валидной цели и пересчёт сводки; отклонение неверных данных исключением `BadRequestException` (HTTP 400) без записи в БД. |
| **Фронтенд · Цель и долг сна (утилиты)** | `rgr-sleep-goals/frontend/src/shared/lib/sleepGoalUtils.test.ts` | Форматирование нулевого и отрицательного долга сна (`formatSleepDebt`), валидация формы цели сна (допустимый диапазон 4–12 ч, формат времени ЧЧ:ММ, качество 1–5, отклонение неверного ввода). |
| **Фронтенд · API цели сна** | `rgr-sleep-goals/frontend/src/api/sleepGoalApi.test.ts` | Асинхронные `fetchSleepGoalSummary` и `updateSleepGoal` с подменой `httpClient`: проверка успешного ответа, валидации схемы и выброса ошибки на повреждённом ответе сервера. |
| **Фронтенд · Дневник сна и валидация данных** | `rgr-sleep-goals/frontend/src/shared/lib/sleepUtils.test.ts`<br/>`rgr-sleep-goals/frontend/src/types/sleepGuards.test.ts`<br/>`rgr-sleep-goals/frontend/src/api/sleepApi.test.ts` | Расчёт длительности сна через полночь, средняя статистика, пустые/некорректные данные, type guards для `unknown`, асинхронные CRUD-запросы с подменой ответа сервера. |

---

## 5. Листинг программы

### Листинг 1. Расчёт недельного долга сна и статуса восстановления (`backend/src/sleep-goal/sleep-goal.calculator.ts`)
Отвечает за чистую бизнес-логику: сравнивает фактический сон за последние 7 ночей с персональной целью и вычисляет долг сна, статус восстановления и рекомендацию.
```ts
export function calculateSleepDebtSummary(
  goal: SleepGoalEntity,
  sessions: readonly SleepSessionEntity[]
): SleepDebtSummary {
  const recent = sessions.slice(0, 7);
  const analyzedNights = recent.length;
  if (analyzedNights === 0) {
    return {
      goal, analyzedNights: 0, totalSleepHours: 0, expectedSleepHours: 0,
      sleepDebtHours: 0, goalCompletionPercent: 100, qualityMetNights: 0,
      recoveryStatus: 'optimal',
      recommendation: 'Добавьте записи сна за последние дни, чтобы рассчитать персональный долг сна.',
    };
  }
  const totalSleepHours = Number(recent.reduce((sum, item) => sum + item.durationHours, 0).toFixed(1));
  const expectedSleepHours = Number((analyzedNights * goal.targetHours).toFixed(1));
  const sleepDebtHours = Number(Math.max(0, expectedSleepHours - totalSleepHours).toFixed(1));
  const goalCompletionPercent = Math.min(100, Math.round((totalSleepHours / expectedSleepHours) * 100));
  const qualityMetNights = recent.filter((item) => item.quality >= goal.minQualityGoal).length;

  let recoveryStatus: RecoveryStatus = 'optimal';
  let recommendation = 'Отличный ритм! Вы соблюдаете персональную норму сна — поддерживайте текущий график.';
  if (sleepDebtHours >= 5) {
    recoveryStatus = 'critical_debt';
    recommendation = `Накоплен заметный долг сна (${sleepDebtHours} ч). Попробуйте ложиться на 45–60 минут раньше цели (${goal.bedtimeTarget}) ближайшие 3 дня.`;
  } else if (sleepDebtHours >= 1.5) {
    recoveryStatus = 'mild_debt';
    recommendation = `Есть небольшой недосып (${sleepDebtHours} ч). Рекомендуется лечь сегодня к ${goal.bedtimeTarget}, чтобы восстановить баланс.`;
  }
  return { goal, analyzedNights, totalSleepHours, expectedSleepHours, sleepDebtHours, goalCompletionPercent, qualityMetNights, recoveryStatus, recommendation };
}
```

### Листинг 2. Чтение и обновление цели сна в SQLite (`backend/src/sleep-goal/sleep-goal.repository.ts`)
Отвечает за работу с таблицей `sleep_goals` в базе данных SQLite через параметризованный SQL-запрос `UPSERT`.
```ts
upsertGoal(dto: UpdateSleepGoalDto): SleepGoalEntity {
  const updatedAt = new Date().toISOString();
  this.sqlite.db
    .prepare(
      `INSERT INTO sleep_goals (id, target_hours, bedtime_target, waketime_target, min_quality_goal, updated_at)
       VALUES (1, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         target_hours = excluded.target_hours,
         bedtime_target = excluded.bedtime_target,
         waketime_target = excluded.waketime_target,
         min_quality_goal = excluded.min_quality_goal,
         updated_at = excluded.updated_at`
    )
    .run(dto.targetHours, dto.bedtimeTarget, dto.waketimeTarget, dto.minQualityGoal, updatedAt);
  return { ...dto, updatedAt };
}
```

### Листинг 3. REST-контроллер модуля цели сна (`backend/src/sleep-goal/sleep-goal.controller.ts`)
Отвечает за HTTP-маршруты, через которые фронтенд читает цель/сводку и сохраняет изменения.
```ts
@Controller('api/sleep-goal')
export class SleepGoalController {
  constructor(private readonly goalService: SleepGoalService) {}

  @Get()
  getGoal(): SleepGoalEntity {
    return this.goalService.getGoal();
  }

  @Get('summary')
  getSummary(): SleepDebtSummary {
    return this.goalService.getSummary();
  }

  @Put()
  updateGoal(@Body() body: unknown): SleepDebtSummary {
    return this.goalService.updateGoal(body);
  }
}
```

### Листинг 4. Кеширование и инвалидация запросов на фронтенде (`frontend/src/hooks/useSleepGoalQueries.ts`)
Отвечает за кеширование сводки долга сна в TanStack Query (`staleTime: 30_000`) и автоматическое обновление кеша после сохранения цели без перезагрузки страницы.
```ts
export function useSleepGoalSummaryQuery() {
  return useQuery<SleepDebtSummary, Error>({
    queryKey: SLEEP_GOAL_SUMMARY_QUERY_KEY,
    queryFn: fetchSleepGoalSummary,
    staleTime: 30_000,
    gcTime: 5 * 60_000,
    retry: 1,
  });
}

export function useUpdateSleepGoalMutation() {
  const queryClient = useQueryClient();
  return useMutation<SleepDebtSummary, Error, UpdateSleepGoalPayload>({
    mutationFn: (payload) => updateSleepGoal(payload),
    onSuccess: (updatedSummary) => {
      queryClient.setQueryData(SLEEP_GOAL_SUMMARY_QUERY_KEY, updatedSummary);
      void queryClient.invalidateQueries({ queryKey: SLEEP_GOAL_SUMMARY_QUERY_KEY });
    },
  });
}
```

### Листинг 5. Валидация ответа API без `as` (`frontend/src/api/sleepGoalApi.ts`)
Отвечает за сетевое взаимодействие с бэкендом через Axios и проверку структуры полученных данных на этапе выполнения (`unknown → SleepDebtSummary`).
```ts
export async function fetchSleepGoalSummary(): Promise<SleepDebtSummary> {
  const response = await httpClient.get<unknown>('/sleep-goal/summary');
  return parseSleepDebtSummary(response.data);
}

export async function updateSleepGoal(payload: UpdateSleepGoalPayload): Promise<SleepDebtSummary> {
  const response = await httpClient.put<unknown>('/sleep-goal', payload);
  return parseSleepDebtSummary(response.data);
}
```
