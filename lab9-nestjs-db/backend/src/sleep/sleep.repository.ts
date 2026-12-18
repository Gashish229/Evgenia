import { Injectable } from '@nestjs/common';
import { SqliteService } from '../database/sqlite.service';
import type {
  CreateOrReplaceSleepDto,
  PatchSleepDto,
  SleepQuality,
  SleepSessionEntity,
} from './sleep.types';

interface SleepRow {
  id: string;
  date: string;
  bed_time: string;
  wake_time: string;
  duration_hours: number;
  quality: number;
  note: string;
}

function mapRow(row: SleepRow): SleepSessionEntity {
  return {
    id: row.id,
    date: row.date,
    bedTime: row.bed_time,
    wakeTime: row.wake_time,
    durationHours: Number(row.duration_hours),
    quality: row.quality as SleepQuality,
    note: row.note,
  };
}

@Injectable()
export class SleepRepository {
  constructor(private readonly sqlite: SqliteService) {}

  findAll(): SleepSessionEntity[] {
    const rows = this.sqlite.db
      .prepare('SELECT * FROM sleep_sessions ORDER BY date DESC, id DESC')
      .all() as unknown as SleepRow[];
    return rows.map(mapRow);
  }

  findById(id: string): SleepSessionEntity | null {
    const row = this.sqlite.db
      .prepare('SELECT * FROM sleep_sessions WHERE id = ?')
      .get(id) as unknown as SleepRow | undefined;
    return row ? mapRow(row) : null;
  }

  create(id: string, dto: CreateOrReplaceSleepDto): SleepSessionEntity {
    this.sqlite.db
      .prepare(
        `INSERT INTO sleep_sessions (id, date, bed_time, wake_time, duration_hours, quality, note)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        dto.date,
        dto.bedTime,
        dto.wakeTime,
        dto.durationHours,
        dto.quality,
        dto.note
      );
    return { id, ...dto };
  }

  replace(id: string, dto: CreateOrReplaceSleepDto): SleepSessionEntity | null {
    const existing = this.findById(id);
    if (!existing) return null;

    this.sqlite.db
      .prepare(
        `UPDATE sleep_sessions
         SET date = ?, bed_time = ?, wake_time = ?, duration_hours = ?, quality = ?, note = ?
         WHERE id = ?`
      )
      .run(
        dto.date,
        dto.bedTime,
        dto.wakeTime,
        dto.durationHours,
        dto.quality,
        dto.note,
        id
      );

    return this.findById(id);
  }

  patch(id: string, patch: PatchSleepDto): SleepSessionEntity | null {
    const existing = this.findById(id);
    if (!existing) return null;

    const merged: CreateOrReplaceSleepDto = {
      date: patch.date ?? existing.date,
      bedTime: patch.bedTime ?? existing.bedTime,
      wakeTime: patch.wakeTime ?? existing.wakeTime,
      durationHours: patch.durationHours ?? existing.durationHours,
      quality: patch.quality ?? existing.quality,
      note: patch.note ?? existing.note,
    };

    return this.replace(id, merged);
  }

  remove(id: string): boolean {
    const result = this.sqlite.db
      .prepare('DELETE FROM sleep_sessions WHERE id = ?')
      .run(id);
    return Number(result.changes) > 0;
  }
}
