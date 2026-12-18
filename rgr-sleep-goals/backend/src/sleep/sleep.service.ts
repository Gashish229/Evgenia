import { Injectable, NotFoundException } from '@nestjs/common';
import { SleepRepository } from './sleep.repository';
import type {
  CreateOrReplaceSleepDto,
  PatchSleepDto,
  SleepSessionEntity,
} from './sleep.types';

@Injectable()
export class SleepService {
  constructor(private readonly repository: SleepRepository) {}

  findAll(simulateError = false): SleepSessionEntity[] {
    if (simulateError) {
      // Учебное воспроизведение внутреннего сбоя сервиса (технические детали скроет AllExceptionsFilter)
      throw new Error('SQLITE_IOERR: simulated database connection failure');
    }
    return this.repository.findAll();
  }

  findById(id: string, simulateError = false): SleepSessionEntity {
    if (simulateError) {
      throw new Error('SQLITE_IOERR: simulated database read failure');
    }
    const found = this.repository.findById(id);
    if (!found) {
      throw new NotFoundException(`Запись сна с идентификатором "${id}" не найдена.`);
    }
    return found;
  }

  create(dto: CreateOrReplaceSleepDto, simulateError = false): SleepSessionEntity {
    if (simulateError) {
      throw new Error('SQLITE_FULL: simulated database write failure');
    }
    const id = `sleep-${Date.now()}`;
    return this.repository.create(id, dto);
  }

  replace(id: string, dto: CreateOrReplaceSleepDto): SleepSessionEntity {
    const updated = this.repository.replace(id, dto);
    if (!updated) {
      throw new NotFoundException(`Запись сна с идентификатором "${id}" не найдена.`);
    }
    return updated;
  }

  patch(id: string, dto: PatchSleepDto): SleepSessionEntity {
    const updated = this.repository.patch(id, dto);
    if (!updated) {
      throw new NotFoundException(`Запись сна с идентификатором "${id}" не найдена.`);
    }
    return updated;
  }

  remove(id: string): { deletedId: string } {
    const deleted = this.repository.remove(id);
    if (!deleted) {
      throw new NotFoundException(`Запись сна с идентификатором "${id}" не найдена.`);
    }
    return { deletedId: id };
  }
}
