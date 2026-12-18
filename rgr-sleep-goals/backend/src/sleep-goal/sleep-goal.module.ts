import { Module } from '@nestjs/common';
import { SleepModule } from '../sleep/sleep.module';
import { SleepGoalController } from './sleep-goal.controller';
import { SleepGoalRepository } from './sleep-goal.repository';
import { SleepGoalService } from './sleep-goal.service';

@Module({
  imports: [SleepModule],
  controllers: [SleepGoalController],
  providers: [SleepGoalRepository, SleepGoalService],
})
export class SleepGoalModule {}
