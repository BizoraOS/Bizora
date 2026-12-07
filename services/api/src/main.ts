import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import { Logger } from "nestjs-pino";
import { AppModule } from "./app.module.js";
import { requestIdMiddleware } from "./common/middleware/request-id.middleware.js";
import { APP_NAME, APP_VERSION } from "./config/app-info.js";
import { APP_CONFIG, type AppConfig } from "./config/env.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(app.get(Logger));

  const config = app.get<AppConfig>(APP_CONFIG);
  const docsEnabled = config.NODE_ENV !== "production";

  // Express middleware added here runs before Nest's body parser and module middleware.
  app.use(requestIdMiddleware);
  // Cloud Run sits behind one Google front end hop; trust only that hop for req.ip
  // so clients cannot spoof X-Forwarded-For to dodge rate limiting.
  app.set("trust proxy", 1);
  // Swagger UI needs inline scripts, so CSP is relaxed only where docs are served.
  app.use(helmet({ contentSecurityPolicy: docsEnabled ? false : undefined }));
  app.enableCors({ origin: config.CORS_ORIGINS });
  app.enableShutdownHooks();

  if (docsEnabled) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle("StellarOS API")
        .setDescription(APP_NAME)
        .setVersion(APP_VERSION)
        .build(),
    );
    SwaggerModule.setup("docs", app, document);
  }

  await app.listen(config.PORT, "0.0.0.0");
}

void bootstrap();
