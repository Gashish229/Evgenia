import { Injectable, OnModuleDestroy } from '@nestjs/common';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

@Injectable()
export class SqliteService implements OnModuleDestroy {
  public readonly db: DatabaseSync;

  constructor() {
    const dbPath =
      process.env.SQLITE_DB_PATH ||
      path.resolve(process.cwd(), 'sleep_tracker.sqlite');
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
    `);

    const countRow = this.db
      .prepare('SELECT COUNT(*) as total FROM sleep_sessions')
      .get() as { total: number } | undefined;

    if (!countRow || countRow.total === 0) {
      const insert = this.db.prepare(`
        INSERT INTO sleep_sessions (id, date, bed_time, wake_time, duration_hours, quality, note)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      insert.run(
        'sleep-201',
        '2026-11-20',
        '23:10',
        '07:10',
        8.0,
        5,
        'Отличный восстановительный сон (данные из SQLite).'
      );
      insert.run(
        'sleep-202',
        '2026-11-21',
        '00:25',
        '07:05',
        6.7,
        3,
        'Поздний отход ко сну перед подготовкой к защите.'
      );
      insert.run(
        'sleep-203',
        '2026-11-22',
        '23:30',
        '07:30',
        8.0,
        4,
        'Спокойный сон, комфортная температура в комнате.'
      );
    }
  }

  onModuleDestroy(): void {
    this.db.close();
  }
}
