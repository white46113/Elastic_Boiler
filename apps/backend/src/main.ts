/**
 * @file main.ts
 * @description Application Entry Point
 *
 * This file bootstraps the NestJS HTTP application. It performs the following startup tasks:
 * 1. Creates the Nest application instance using the root `AppModule`.
 * 2. Configures Cross-Origin Resource Sharing (CORS) so frontend applications (e.g. Next.js on port 3000)
 *    can interact with the API securely.
 * 3. Registers a global `ValidationPipe` to enforce strict DTO validation, strip unwhitelisted payload fields,
 *    and automatically transform incoming request types (e.g., query strings into numbers).
 * 4. Binds the HTTP server to the designated port (from `process.env.PORT` or default 4000).
 */

import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

/**
 * Bootstraps and starts the NestJS HTTP server.
 */
async function bootstrap() {
  // Initialize the application with the root AppModule
  const app = await NestFactory.create(AppModule);

  // Enable CORS to allow the Next.js frontend to communicate with this API
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Enable global validation pipe for all controller endpoints
  // - whitelist: strips away properties not defined in the corresponding DTO
  // - forbidNonWhitelisted: rejects requests containing unknown properties with an HTTP 400 error
  // - transform: converts incoming request primitive types according to DTO definitions
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Resolve port from environment or fallback to 4000
  const port = process.env.PORT ?? 4000;
  await app.listen(port);
  console.log(`🚀 NestJS Backend running at http://localhost:${port}`);
}

bootstrap();
