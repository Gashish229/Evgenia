import { Injectable, OnModuleDestroy } from '@nestjs/common';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

@Injectable()
export class SqliteService implements OnModuleDestroy {
  public readonly db: DatabaseSync;

  constructor() {
    const dbPath =
      process.env.SQLITE_DB_PATH ||
      path.resolve(process.cwd(), 'sleep_tracker_rgr.sqlite');
    this.db = new DatabaseSync(dbPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sleep_sessions (
        id TEXT PRIMARY KEY,
        date TEXT NOT NULL,
        bed_time TEXT NOT NULL,
        wake_time TEXT NOT NULL,
        duration_hours REAL NOT NULL,
        quality INTEGER NOT NULL CHECK (quality BETWEEN 1 AND 5),
        note TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS sleep_goals (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        target_hours REAL NOT NULL,
        bedtime_target TEXT NOT NULL,
        waketime_target TEXT NOT NULL,
        min_quality_goal INTEGER NOT NULL CHECK (min_quality_goal BETWEEN 1 AND 5),
        updated_at TEXT NOT NULL
      );
    `);

    const countRow = this.db
      .prepare('SELECT COUNT(*) as total FROM sleep_sessions')
      .get() as { total: number } | undefined;

    if (!countRow || countRow.total === 0) {
      const insert = this.db.prepare(`
        INSERT INTO sleep_sessions (id, date, bed_time, wake_time, duration_hours, quality, note)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      insert.run('sleep-301', '2026-12-01', '23:10', '07:10', 8.0, 5, 'Отличный восстановительный сон.');
      insert.run('sleep-302', '2026-12-02', '00:30', '07:00', 6.5, 3, 'Поздно легла после подготовки отчёта.');
      insert.run('sleep-303', '2026-12-03', '23:45', '07:15', 7.5, 4, 'Спокойный сон, комфортный подъём.');
      insert.run('sleep-304', '2026-12-04', '00:15', '06:45', 6.5, 3, 'Небольшой недосып в середине недели.');
    }

    const goalRow = this.db
      .prepare('SELECT id FROM sleep_goals WHERE id = 1')
      .get() as { id: number } | undefined;

    if (!goalRow) {
      this.db
        .prepare(
          `INSERT INTO sleep_goals (id, target_hours, bedtime_target, waketime_target, min_quality_goal, updated_at)
           VALUES (1, ?, ?, ?, ?, ?)`
        )
        .run(8.0, '23:00', '07:00', 4, new Date().toISOString());
    }
  }

  onModuleDestroy(): void {
    this.db.close();
  }
}
