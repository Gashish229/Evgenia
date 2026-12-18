import {
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { SleepService } from './sleep.service';
import { validateFullSleepDto, validatePatchSleepDto } from './sleep.validator';
import type { SleepSessionEntity } from './sleep.types';

@Controller('api/sleep')
export class SleepController {
  constructor(private readonly sleepService: SleepService) {}

  private shouldSimulateError(queryFlag?: string, headerFlag?: string): boolean {
    return queryFlag === 'true' || headerFlag === 'true';
  }

  @Get()
  findAll(
    @Query('empty') empty?: string,
    @Query('fail') fail?: string,
    @Query('simulateError') simulateError?: string,
    @Headers('x-simulate-error') simulateHeader?: string
  ): SleepSessionEntity[] {
    if (empty === 'true') {
      return [];
    }
    const shouldFail =
      fail === 'true' || this.shouldSimulateError(simulateError, simulateHeader);
    return this.sleepService.findAll(shouldFail);
  }

  @Get(':id')
  findById(
    @Param('id') id: string,
    @Query('simulateError') simulateError?: string,
    @Headers('x-simulate-error') simulateHeader?: string
  ): SleepSessionEntity {
    return this.sleepService.findById(
      id,
      this.shouldSimulateError(simulateError, simulateHeader)
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() body: unknown,
    @Query('simulateError') simulateError?: string,
    @Headers('x-simulate-error') simulateHeader?: string
  ): SleepSessionEntity {
    const dto = validateFullSleepDto(body);
    return this.sleepService.create(
      dto,
      this.shouldSimulateError(simulateError, simulateHeader)
    );
  }

  @Put(':id')
  replace(@Param('id') id: string, @Body() body: unknown): SleepSessionEntity {
    const dto = validateFullSleepDto(body);
    return this.sleepService.replace(id, dto);
  }

  @Patch(':id')
  patch(@Param('id') id: string, @Body() body: unknown): SleepSessionEntity {
    const dto = validatePatchSleepDto(body);
    return this.sleepService.patch(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string): { deletedId: string } {
    return this.sleepService.remove(id);
  }
}
