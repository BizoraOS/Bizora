import { Global, Module } from "@nestjs/common";
import { APP_CONFIG, loadConfig } from "./env.js";

/** Validates the environment once at startup and exposes it as APP_CONFIG everywhere. */
@Global()
@Module({
  providers: [{ provide: APP_CONFIG, useFactory: () => loadConfig() }],
  exports: [APP_CONFIG],
})
export class AppConfigModule {}
