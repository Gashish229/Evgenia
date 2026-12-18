import { Injectable } from '@nestjs/common';
import { SqliteService } from '../database/sqlite.service';
import type { SleepQuality } from '../sleep/sleep.types';
import type { SleepGoalEntity, UpdateSleepGoalDto } from './sleep-goal.types';

interface SleepGoalRow {
  target_hours: number;
  bedtime_target: string;
  waketime_target: string;
  min_quality_goal: number;
  updated_at: string;
}

@Injectable()
export class SleepGoalRepository {
  constructor(private readonly sqlite: SqliteService) {}

  getGoal(): SleepGoalEntity {
    const row = this.sqlite.db
      .prepare('SELECT * FROM sleep_goals WHERE id = 1')
      .get() as unknown as SleepGoalRow | undefined;

    if (!row) {
      return this.upsertGoal({
        targetHours: 8,
        bedtimeTarget: '23:00',
        waketimeTarget: '07:00',
        minQualityGoal: 4,
      });
    }

    return {
      targetHours: Number(row.target_hours),
      bedtimeTarget: row.bedtime_target,
      waketimeTarget: row.waketime_target,
      minQualityGoal: row.min_quality_goal as SleepQuality,
      updatedAt: row.updated_at,
    };
  }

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
      .run(
        dto.targetHours,
        dto.bedtimeTarget,
        dto.waketimeTarget,
        dto.minQualityGoal,
        updatedAt
      );

    return {
      ...dto,
      updatedAt,
    };
  }
}
