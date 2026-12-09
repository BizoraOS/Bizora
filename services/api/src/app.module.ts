import { Module } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, APP_PIPE } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { LoggerModule } from "nestjs-pino";
import { AllExceptionsFilter } from "./common/filters/all-exceptions.filter.js";
import { ZodValidationPipe } from "./common/pipes/zod-validation.pipe.js";
import { AppConfigModule } from "./config/config.module.js";
import { APP_CONFIG, type AppConfig } from "./config/env.js";
import { loggerOptions } from "./config/logger.config.js";
import { FirebaseModule } from "./modules/firebase/firebase.module.js";
import { GcpModule } from "./modules/gcp/gcp.module.js";
import { HealthModule } from "./modules/health/health.module.js";

@Module({
  imports: [
    AppConfigModule,
    LoggerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: loggerOptions,
    }),
    ThrottlerModule.forRootAsync({
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig) => ({
        throttlers: [
          { ttl: config.THROTTLE_TTL_MS, limit: config.THROTTLE_LIMIT },
        ],
      }),
    }),
    FirebaseModule,
    GcpModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_PIPE, useClass: ZodValidationPipe },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
