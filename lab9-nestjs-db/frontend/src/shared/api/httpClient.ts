import axios, { AxiosError } from 'axios';

const envBaseUrl: unknown = import.meta.env.VITE_API_URL;
const baseURL = typeof envBaseUrl === 'string' && envBaseUrl.length > 0
  ? envBaseUrl
  : 'http://localhost:3001/api';

export const httpClient = axios.create({
  baseURL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-App': 'Somnia-Sleep-Tracker',
  },
});

httpClient.interceptors.request.use(
  (config) => {
    const method = (config.method ?? 'GET').toUpperCase();
    const fullUrl = `${config.baseURL ?? ''}${config.url ?? ''}`;
    console.info(`[HTTP Request] ${method} ${fullUrl}`, config.params ?? '');
    return config;
  },
  (error: unknown) => {
    console.error('[HTTP Request Error]', error);
    return Promise.reject(error);
  }
);

function extractServerMessage(data: unknown): string | null {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const record: Record<string, unknown> = Object(data);
    const msg = record.message;
    if (typeof msg === 'string' && msg.length > 0) return msg;
    if (Array.isArray(msg)) {
      const text = msg.filter((m): m is string => typeof m === 'string').join('; ');
      if (text.length > 0) return text;
    }
  }
  return null;
}

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (error instanceof AxiosError) {
      const serverMessage = extractServerMessage(error.response?.data);
      if (serverMessage !== null) {
        return Promise.reject(new Error(serverMessage));
      }
      if (error.code === 'ERR_NETWORK') {
        return Promise.reject(
          new Error('Нет соединения с сервером API (проверьте запуск сервера на порту 3001).')
        );
      }
    }
    return Promise.reject(new Error('Не удалось выполнить запрос к серверу.'));
  }
);
