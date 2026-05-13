import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from '@nestjs/common';
import { HttpErrorFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🔥 GLOBAL PREFIX
  app.setGlobalPrefix('api');

  // 🔥 VALIDATION (ENG MUHIM)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // ortiqcha fieldlarni olib tashlaydi
      forbidNonWhitelisted: true, // ortiqcha field bo‘lsa error beradi
      transform: true, // string → number convert
    }),
  );

  // 🔥 ERROR FILTER
  app.useGlobalFilters(new HttpErrorFilter());

  // 🔥 COOKIE PARSER
  app.use(cookieParser());

  // 🔥 CORS (frontend uchun)
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // 🔥 PORT
  const PORT = process.env.PORT || 3000;
  await app.listen(PORT);

  console.log(`🚀 Server running on http://localhost:${PORT}/api`);
}

bootstrap();