import { httpClient } from '@shared/api/httpClient';
import {
  createSleepSession,
  deleteSleepSession,
  fetchSleepSessions,
} from '@api/sleepApi';

jest.mock('@shared/api/httpClient', () => ({
  httpClient: {
    get: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedGet = jest.mocked(httpClient.get);
const mockedPost = jest.mocked(httpClient.post);
const mockedDelete = jest.mocked(httpClient.delete);

describe('sleepApi (асинхронные unit-тесты с подменой ответа сервера)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetchSleepSessions возвращает валидный массив записей сна при успешном ответе', async () => {
    const serverPayload = [
      {
        id: 'sleep-1',
        date: '2026-10-12',
        bedTime: '23:00',
        wakeTime: '07:30',
        durationHours: 8.5,
        quality: 5,
        note: 'Отличный сон',
      },
    ];
    mockedGet.mockResolvedValueOnce({ data: serverPayload });

    const result = await fetchSleepSessions('normal');
    expect(mockedGet).toHaveBeenCalledWith('/sleep', { params: {} });
    expect(result).toEqual(serverPayload);
  });

  it('fetchSleepSessions выбрасывает ошибку, если сервер вернул неверную структуру', async () => {
    mockedGet.mockResolvedValueOnce({ data: { invalid: true } });

    await expect(fetchSleepSessions('normal')).rejects.toThrow(
      'Сервер вернул некорректный список записей сна'
    );
  });

  it('fetchSleepSessions пробрасывает сетевую ошибку сервера', async () => {
    mockedGet.mockRejectedValueOnce(new Error('Сервер временно недоступен'));

    await expect(fetchSleepSessions('error')).rejects.toThrow('Сервер временно недоступен');
  });

  it('createSleepSession отправляет POST и валидирует созданную запись', async () => {
    const dto = {
      date: '2026-10-15',
      bedTime: '23:30',
      wakeTime: '07:00',
      durationHours: 7.5,
      quality: 4 as const,
      note: 'Спокойная ночь',
    };
    const created = { id: 'sleep-99', ...dto };
    mockedPost.mockResolvedValueOnce({ data: created });

    const result = await createSleepSession(dto);
    expect(mockedPost).toHaveBeenCalledWith('/sleep', dto);
    expect(result).toEqual(created);
  });

  it('deleteSleepSession отправляет DELETE и возвращает deletedId', async () => {
    mockedDelete.mockResolvedValueOnce({ data: { deletedId: 'sleep-1' } });

    const result = await deleteSleepSession('sleep-1');
    expect(mockedDelete).toHaveBeenCalledWith('/sleep/sleep-1');
    expect(result).toEqual({ deletedId: 'sleep-1' });
  });
});
