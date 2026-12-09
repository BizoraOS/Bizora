import { SecretManagerServiceClient } from "@google-cloud/secret-manager";
import { Inject, Injectable, type OnModuleDestroy } from "@nestjs/common";
import { APP_CONFIG, type AppConfig } from "../../config/env.js";

// Secret Manager's own rule for secret ids.
const SECRET_NAME = /^[\w-]{1,255}$/;

/**
 * Reads secrets from Secret Manager in GCP_PROJECT_ID. Values are cached in memory for
 * the life of the process, so a rotated secret is picked up on the next deploy or
 * restart. Never log the returned values.
 */
@Injectable()
export class SecretManagerService implements OnModuleDestroy {
  private readonly client = new SecretManagerServiceClient();
  private readonly cache = new Map<string, Promise<string>>();

  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  /** The secret's value as UTF-8 text, e.g. getSecret("horizon-api-key"). */
  getSecret(name: string, version = "latest"): Promise<string> {
    if (!SECRET_NAME.test(name)) {
      throw new Error(`Invalid secret name: ${name}`);
    }
    const resource = this.client.secretVersionPath(
      this.config.GCP_PROJECT_ID,
      name,
      version,
    );

    let value = this.cache.get(resource);
    if (value === undefined) {
      value = this.access(resource);
      this.cache.set(resource, value);
      // Failures are not cached, so a transient error can be retried.
      value.catch(() => this.cache.delete(resource));
    }
    return value;
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.close();
  }

  private async access(resource: string): Promise<string> {
    const [version] = await this.client.accessSecretVersion({ name: resource });
    const data = version.payload?.data;
    if (data === null || data === undefined) {
      throw new Error(`Secret version has no payload: ${resource}`);
    }
    return typeof data === "string" ? data : Buffer.from(data).toString("utf8");
  }
}
