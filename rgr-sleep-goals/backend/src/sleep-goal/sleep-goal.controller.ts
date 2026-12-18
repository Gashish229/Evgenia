import { Body, Controller, Get, Put } from '@nestjs/common';
import { SleepGoalService } from './sleep-goal.service';
import type { SleepDebtSummary, SleepGoalEntity } from './sleep-goal.types';

@Controller('api/sleep-goal')
export class SleepGoalController {
  constructor(private readonly goalService: SleepGoalService) {}

  @Get()
  getGoal(): SleepGoalEntity {
    return this.goalService.getGoal();
  }

  @Get('summary')
  getSummary(): SleepDebtSummary {
    return this.goalService.getSummary();
  }

  @Put()
  updateGoal(@Body() body: unknown): SleepDebtSummary {
    return this.goalService.updateGoal(body);
  }
}
