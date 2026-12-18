import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Request, Response } from 'express';

function describeOperation(method: string, path: string): string {
  if (path.startsWith('/api/sleep')) {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'чтение записей сна';
      case 'POST':
        return 'создание записи сна';
      case 'PUT':
        return 'полное обновление записи сна';
      case 'PATCH':
        return 'частичное обновление записи сна';
      case 'DELETE':
        return 'удаление записи сна';
      default:
        return 'обработка запроса к записям сна';
    }
  }
  return 'выполнение операции на сервере';
}

/**
 * Глобальный фильтр исключений:
 * - Для HTTP 400 возвращает понятные подсказки, что исправить в запросе.
 * - Для HTTP 500 поясняет, какая операция не удалась, не раскрывая стектрейс и детали БД.
 */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();

      if (status >= 500) {
        const operation = describeOperation(request.method, request.path);
        response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Internal Server Error',
          message: `Не удалось выполнить операцию (${operation}) из-за внутреннего сбоя сервера. Повторите попытку позже.`,
        });
        return;
      }

      if (typeof body === 'string') {
        response.status(status).json({ statusCode: status, message: body });
        return;
      }

      response.status(status).json(body);
      return;
    }

    // Необработанный внутренний сбой: логируем на сервере, клиенту отдаём безопасное сообщение
    console.error('[Internal Server Error]', exception);
    const operation = describeOperation(request.method, request.path);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      error: 'Internal Server Error',
      message: `Не удалось выполнить операцию (${operation}) из-за внутреннего сбоя сервера. Повторите попытку позже.`,
    });
  }
}
