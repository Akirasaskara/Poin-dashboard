import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  });

  // CORS — allow frontend Next.js mengakses backend
  app.enableCors({
    origin: [
      process.env.FRONTEND_URL ?? 'http://localhost:3001',
      'http://localhost:3001',
      'http://localhost:3000',
    ],
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Global validation pipe — akan validasi semua DTO otomatis
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strip properties yang tidak ada di DTO
      forbidNonWhitelisted: true, // Error jika ada property asing
      transform: true, // Auto-transform type (string ke number, dll)
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Socket.IO adapter
  app.useWebSocketAdapter(new IoAdapter(app));

  // Global prefix untuk semua routes
  app.setGlobalPrefix('api');

  const port = process.env.PORT ?? 4000;
  await app.listen(port);

  console.log(`\n🚀 Backend running on: http://localhost:${port}/api`);
  console.log(`🔌 WebSocket ready on: ws://localhost:${port}\n`);
}
// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
