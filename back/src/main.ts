import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { ValidationPipe } from './common/pipes/validation.pipe';
import pino from 'pino';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Apply global pipes and filters
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());

  // Enable CORS if needed
  app.enableCors();

  const port = process.env.PORT || 3000;
  await app.listen(port);
  const logger = pino();
  logger.info(`Application is running on: http://localhost:${port}`);
}
bootstrap();