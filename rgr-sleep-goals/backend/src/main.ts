import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/all-exceptions.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type,X-Client-App,X-Simulate-Error',
  });
  app.useGlobalFilters(new AllExceptionsFilter());

  const port = Number(process.env.PORT) || 3001;
  await app.listen(port);
  console.log(`[NestJS Somnia API] запущен на http://localhost:${port}/api/sleep`);
}

void bootstrap();
