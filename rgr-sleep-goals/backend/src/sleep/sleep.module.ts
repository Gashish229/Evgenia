import { Module } from '@nestjs/common';
import { SqliteService } from '../database/sqlite.service';
import { SleepController } from './sleep.controller';
import { SleepRepository } from './sleep.repository';
import { SleepService } from './sleep.service';

@Module({
  controllers: [SleepController],
  providers: [SqliteService, SleepRepository, SleepService],
  exports: [SqliteService, SleepRepository, SleepService],
})
export class SleepModule {}
