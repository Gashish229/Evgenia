# Лабораторная работа 8 — Unit и E2E-тестирование (Somnia)

## Запуск приложения
1. Установите зависимости фронтенда:
   ```bash
   cd frontend
   npm install
   ```
2. Запустите локальный сервер API (в отдельном терминале):
   ```bash
   node mock-api/server.mjs
   ```
3. Запустите сайт:
   ```bash
   cd frontend
   npm run dev
   ```
   Приложение откроется на `http://localhost:5178`.

## Запуск проверок и тестов
- Проверка типов TypeScript:
  ```bash
  cd frontend
  npm run typecheck
  ```
- Запуск unit-тестов (Jest — синхронные и асинхронные):
  ```bash
  cd frontend
  npm test
  ```
- Запуск E2E-тестов (Playwright):
  ```bash
  cd frontend
  npm run test:e2e
  ```
  Playwright автоматически поднимет dev-сервер Vite, выполнит сценарии в браузере и проверит результат на странице.
