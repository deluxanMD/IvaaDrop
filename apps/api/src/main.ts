import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { loadEnv } from './config/env.js';

try {
  process.loadEnvFile();
} catch {
  // No .env file; variables come from the environment.
}

const env = loadEnv();
const app = await NestFactory.create(AppModule);
app.enableCors({ origin: env.CORS_ORIGINS });
app.enableShutdownHooks();
await app.listen(env.PORT);
