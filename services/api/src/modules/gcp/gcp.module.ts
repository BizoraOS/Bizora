import { Global, Module } from "@nestjs/common";
import { GoogleGenAI } from "@google/genai";
import { APP_CONFIG, type AppConfig } from "../../config/env.js";
import { CloudStorageService } from "./cloud-storage.service.js";
import { VERTEX_AI } from "./gcp.tokens.js";
import { KmsService } from "./kms.service.js";
import { SecretManagerService } from "./secret-manager.service.js";

/**
 * Google Cloud clients as global providers (docs/architecture/google-cloud.md). All of
 * them authenticate with Application Default Credentials and connect lazily, so the API
 * starts without network access. Inject:
 *   constructor(@Inject(VERTEX_AI) private readonly ai: GoogleGenAI) {}
 *   constructor(private readonly secrets: SecretManagerService) {}
 */
@Global()
@Module({
  providers: [
    {
      provide: VERTEX_AI,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig): GoogleGenAI =>
        new GoogleGenAI({
          vertexai: true,
          project: config.GCP_PROJECT_ID,
          location: config.VERTEX_AI_LOCATION,
        }),
    },
    SecretManagerService,
    KmsService,
    CloudStorageService,
  ],
  exports: [VERTEX_AI, SecretManagerService, KmsService, CloudStorageService],
})
export class GcpModule {}
