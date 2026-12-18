import { Module } from '@nestjs/common';
import { SleepModule } from './sleep/sleep.module';
import { SleepGoalModule } from './sleep-goal/sleep-goal.module';

@Module({
  imports: [SleepModule, SleepGoalModule],
})
export class AppModule {}
