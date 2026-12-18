import { BadRequestException } from '@nestjs/common';
import type { CreateOrReplaceSleepDto, PatchSleepDto, SleepQuality } from './sleep.types';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateFullSleepDto(raw: unknown): CreateOrReplaceSleepDto {
  if (!isObject(raw)) {
    throw new BadRequestException(
      'Тело запроса должно быть JSON-объектом с полями date, bedTime, wakeTime, durationHours, quality, note.'
    );
  }

  const errors: string[] = [];

  const date = raw.date;
  if (typeof date !== 'string' || !DATE_RE.test(date)) {
    errors.push('Поле date должно быть строкой в формате ГГГГ-ММ-ДД (например, 2026-11-25).');
  }

  const bedTime = raw.bedTime;
  if (typeof bedTime !== 'string' || !TIME_RE.test(bedTime)) {
    errors.push('Поле bedTime должно быть временем в формате ЧЧ:ММ (например, 23:15).');
  }

  const wakeTime = raw.wakeTime;
  if (typeof wakeTime !== 'string' || !TIME_RE.test(wakeTime)) {
    errors.push('Поле wakeTime должно быть временем в формате ЧЧ:ММ (например, 07:15).');
  }

  const durationHours = raw.durationHours;
  if (
    typeof durationHours !== 'number' ||
    !Number.isFinite(durationHours) ||
    durationHours < 0.5 ||
    durationHours > 24
  ) {
    errors.push('Длительность сна (durationHours) должна быть числом от 0.5 до 24 часов.');
  }

  const quality = raw.quality;
  if (
    typeof quality !== 'number' ||
    !Number.isInteger(quality) ||
    quality < 1 ||
    quality > 5
  ) {
    errors.push('Качество сна (quality) должно быть целым числом от 1 до 5.');
  }

  const note = raw.note === undefined ? '' : raw.note;
  if (typeof note !== 'string' || note.length > 500) {
    errors.push('Заметка (note) должна быть строкой длиной не более 500 символов.');
  }

  if (errors.length > 0) {
    throw new BadRequestException({
      statusCode: 400,
      error: 'Bad Request',
      message: errors.join(' '),
      details: errors,
    });
  }

  return {
    date: date as string,
    bedTime: bedTime as string,
    wakeTime: wakeTime as string,
    durationHours: Number((durationHours as number).toFixed(1)),
    quality: quality as SleepQuality,
    note: (note as string).trim(),
  };
}

export function validatePatchSleepDto(raw: unknown): PatchSleepDto {
  if (!isObject(raw)) {
    throw new BadRequestException('Тело PATCH-запроса должно быть JSON-объектом.');
  }

  const allowedKeys = ['date', 'bedTime', 'wakeTime', 'durationHours', 'quality', 'note'];
  const providedKeys = Object.keys(raw).filter((k) => allowedKeys.includes(k));
  if (providedKeys.length === 0) {
    throw new BadRequestException(
      'Укажите хотя бы одно редактируемое поле для обновления: date, bedTime, wakeTime, durationHours, quality или note.'
    );
  }

  const errors: string[] = [];
  const patch: PatchSleepDto = {};

  if ('date' in raw) {
    if (typeof raw.date !== 'string' || !DATE_RE.test(raw.date)) {
      errors.push('Поле date должно быть в формате ГГГГ-ММ-ДД.');
    } else {
      patch.date = raw.date;
    }
  }

  if ('bedTime' in raw) {
    if (typeof raw.bedTime !== 'string' || !TIME_RE.test(raw.bedTime)) {
      errors.push('Поле bedTime должно быть в формате ЧЧ:ММ.');
    } else {
      patch.bedTime = raw.bedTime;
    }
  }

  if ('wakeTime' in raw) {
    if (typeof raw.wakeTime !== 'string' || !TIME_RE.test(raw.wakeTime)) {
      errors.push('Поле wakeTime должно быть в формате ЧЧ:ММ.');
    } else {
      patch.wakeTime = raw.wakeTime;
    }
  }

  if ('durationHours' in raw) {
    if (
      typeof raw.durationHours !== 'number' ||
      !Number.isFinite(raw.durationHours) ||
      raw.durationHours < 0.5 ||
      raw.durationHours > 24
    ) {
      errors.push('Длительность сна (durationHours) должна быть числом от 0.5 до 24 часов.');
    } else {
      patch.durationHours = Number(raw.durationHours.toFixed(1));
    }
  }

  if ('quality' in raw) {
    if (
      typeof raw.quality !== 'number' ||
      !Number.isInteger(raw.quality) ||
      raw.quality < 1 ||
      raw.quality > 5
    ) {
      errors.push('Качество сна (quality) должно быть целым числом от 1 до 5.');
    } else {
      patch.quality = raw.quality as SleepQuality;
    }
  }

  if ('note' in raw) {
    if (typeof raw.note !== 'string' || raw.note.length > 500) {
      errors.push('Заметка (note) должна быть строкой длиной не более 500 символов.');
    } else {
      patch.note = raw.note.trim();
    }
  }

  if (errors.length > 0) {
    throw new BadRequestException({
      statusCode: 400,
      error: 'Bad Request',
      message: errors.join(' '),
      details: errors,
    });
  }

  return patch;
}
