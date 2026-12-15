import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { loadEnv } from './config/env.js';

try {
  process.loadEnvFile();
} catch {
  // No .env file; variables come from the environment.
}

const env = loadEnv();
const app = await NestFactory.create<NestExpressApplication>(AppModule);
// Behind App Platform's proxy the client address is in X-Forwarded-For; the rate limit needs it.
app.set('trust proxy', env.TRUST_PROXY);
app.enableCors({ origin: env.CORS_ORIGINS });
app.enableShutdownHooks();
await app.listen(env.PORT);
