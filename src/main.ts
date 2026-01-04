import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Enable CORS
  app.enableCors();

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port =
    configService.get<number>('APP_PORT') ||
    configService.get<number>('PORT') ||
    3000;
  const appName = configService.get<string>('APP_NAME', 'Lumina');
  const appUrl = configService.get<string>('APP_URL', `http://localhost:${port}`);

  await app.listen(port);
  console.log(`${appName} is running on: ${appUrl}`);
}

bootstrap();
