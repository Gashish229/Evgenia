# Somnia — Трекер сна (Лабораторные работы №4–9 и РГР)

Учебный full-stack проект **«Somnia — Трекер сна»**, последовательно развиваемый от модульного React-приложения до полнофункционального приложения с NestJS, SQLite, строгой типизацией TypeScript и автоматизированным тестированием (Jest + Playwright).

## Документация и отчёты
- [четверикова_отчет.pdf](./четверикова_отчет.pdf) и [rgr-sleep-goals/RGR_REPORT.md](./rgr-sleep-goals/RGR_REPORT.md) — готовый к сдаче отчёт по РГР (оформление СибГУТИ, 5 разделов: требования, схема работы, архитектура, тестирование, листинг).
- [Sleep_Tracker_Labs_Guide_and_RGR.pdf](./Sleep_Tracker_Labs_Guide_and_RGR.pdf) — подробное руководство по запуску, демонстрации и защите всех лабораторных работ (ЛР 4–9 и РГР).

## Структура репозитория
Каждая следующая работа включает и развивает предыдущую:
1. `lab4-modularity/` — ЛР 4: React + Vite, компоненты, `useState`, `props`, алиасы, слой `shared`, собственный хук `useSleepTracker`.
2. `lab5-api/` — ЛР 5: HTTP API (`mock-api`), Axios instance, request/response интерсепторы, хук `useSleepSessions` с `useEffect` и `reload`.
3. `lab6-state-management/` — ЛР 6: Zustand, React Router (3 страницы + 404), TanStack Query (кеширование, `useQuery`, `useMutation` + инвалидация кеша).
4. `lab7-typescript/` — ЛР 7: строгий TypeScript (`strict`, `noUncheckedIndexedAccess`, `noUnusedLocals`), без `any` и `@ts-ignore`, `Pick`/`Omit`/`Record`, discriminated union, type guards для `unknown`, generics `useLocalStorage<T>` и `toArray<T>`.
5. `lab8-testing/` — ЛР 8: Jest unit-тесты (синхронные и асинхронные) и Playwright E2E-тесты.
6. `lab9-nestjs-db/` — ЛР 9: NestJS + реальная БД SQLite (`node:sqlite`), `GET`/`GET :id`/`POST`/`PUT`/`PATCH`/`DELETE`, обработка HTTP 400 и HTTP 500.
7. `rgr-sleep-goals/` — РГР: сквозной функционал «Персональная цель сна и расчёт недельного долга сна» + unit-тесты бэкенда, unit-тесты фронтенда и E2E Playwright.

## Быстрый запуск
После клонирования установите зависимости в нужной папке (в `frontend` и `backend`, если есть), затем запускайте одной командой из корня нужной лабораторной:
```bash
# Например, запуск РГР (NestJS + SQLite на :3001 и Vite на :5180):
cd rgr-sleep-goals
npm start
```
Для ЛР 4:
```bash
cd lab4-modularity
npm install
npm run dev
```
