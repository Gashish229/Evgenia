import { BadRequestException, Injectable } from '@nestjs/common';
import { SleepRepository } from '../sleep/sleep.repository';
import type { SleepQuality } from '../sleep/sleep.types';
import { calculateSleepDebtSummary } from './sleep-goal.calculator';
import { SleepGoalRepository } from './sleep-goal.repository';
import type {
  SleepDebtSummary,
  SleepGoalEntity,
  UpdateSleepGoalDto,
} from './sleep-goal.types';

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function validateSleepGoalDto(raw: unknown): UpdateSleepGoalDto {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new BadRequestException('Тело запроса должно быть JSON-объектом цели сна.');
  }

  const record = raw as Record<string, unknown>;
  const errors: string[] = [];

  const targetHours = record.targetHours;
  if (
    typeof targetHours !== 'number' ||
    !Number.isFinite(targetHours) ||
    targetHours < 4 ||
    targetHours > 12
  ) {
    errors.push('Целевая длительность сна (targetHours) должна быть от 4 до 12 часов.');
  }

  const bedtimeTarget = record.bedtimeTarget;
  if (typeof bedtimeTarget !== 'string' || !TIME_RE.test(bedtimeTarget)) {
    errors.push('Желаемое время отбоя (bedtimeTarget) должно быть в формате ЧЧ:ММ.');
  }

  const waketimeTarget = record.waketimeTarget;
  if (typeof waketimeTarget !== 'string' || !TIME_RE.test(waketimeTarget)) {
    errors.push('Желаемое время подъёма (waketimeTarget) должно быть в формате ЧЧ:ММ.');
  }

  const minQualityGoal = record.minQualityGoal;
  if (
    typeof minQualityGoal !== 'number' ||
    !Number.isInteger(minQualityGoal) ||
    minQualityGoal < 1 ||
    minQualityGoal > 5
  ) {
    errors.push('Минимальная цель качества сна (minQualityGoal) должна быть целым числом 1–5.');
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
    targetHours: Number((targetHours as number).toFixed(1)),
    bedtimeTarget: bedtimeTarget as string,
    waketimeTarget: waketimeTarget as string,
    minQualityGoal: minQualityGoal as SleepQuality,
  };
}

@Injectable()
export class SleepGoalService {
  constructor(
    private readonly goalRepository: SleepGoalRepository,
    private readonly sleepRepository: SleepRepository
  ) {}

  getGoal(): SleepGoalEntity {
    return this.goalRepository.getGoal();
  }

  getSummary(): SleepDebtSummary {
    const goal = this.goalRepository.getGoal();
    const sessions = this.sleepRepository.findAll();
    return calculateSleepDebtSummary(goal, sessions);
  }

  updateGoal(raw: unknown): SleepDebtSummary {
    const dto = validateSleepGoalDto(raw);
    const savedGoal = this.goalRepository.upsertGoal(dto);
    const sessions = this.sleepRepository.findAll();
    return calculateSleepDebtSummary(savedGoal, sessions);
  }
}
