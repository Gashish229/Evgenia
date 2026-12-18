import { Module } from '@nestjs/common';
import { SleepModule } from './sleep/sleep.module';

@Module({
  imports: [SleepModule],
})
export class AppModule {}
