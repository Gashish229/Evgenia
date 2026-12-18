import axios from 'axios';

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-App': 'Somnia-Sleep-Tracker',
  },
});

// Request-interceptor: логирует метод и адрес каждого запроса в консоль
httpClient.interceptors.request.use(
  (config) => {
    const method = (config.method || 'GET').toUpperCase();
    const fullUrl = `${config.baseURL || ''}${config.url || ''}`;
    console.info(`[HTTP Request] ${method} ${fullUrl}`, config.params ?? '');
    return config;
  },
  (error) => {
    console.error('[HTTP Request Error]', error);
    return Promise.reject(error);
  }
);

// Response-interceptor: централизованная обработка ошибок ответа
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error?.response?.data?.message;
    const message =
      serverMessage ||
      (error.code === 'ERR_NETWORK'
        ? 'Нет соединения с сервером API (проверьте запуск mock-api на порту 3001).'
        : 'Не удалось выполнить запрос к серверу.');
    return Promise.reject(new Error(message));
  }
);
