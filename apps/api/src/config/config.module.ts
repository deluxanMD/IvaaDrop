import { Global, Module } from '@nestjs/common';
import { ENV, loadEnv } from './env.js';

/** Makes the validated environment injectable with `@Inject(ENV)`. */
@Global()
@Module({
  providers: [{ provide: ENV, useFactory: () => loadEnv() }],
  exports: [ENV],
})
export class ConfigModule {}
