import { type AppOptions, applicationDefault, cert } from "firebase-admin/app";
import type { AppConfig } from "../../config/env.js";

export type FirebaseCredentialSource =
  "service-account-file" | "emulators" | "application-default";

/**
 * Decides how the Admin SDK authenticates (docs/architecture/firebase.md):
 * 1. FIREBASE_SERVICE_ACCOUNT_PATH (local development only, rejected in production);
 * 2. emulators only: no credentials needed;
 * 3. otherwise Application Default Credentials, i.e. the Cloud Run service account.
 */
export function firebaseAppOptions(config: AppConfig): {
  options: AppOptions;
  source: FirebaseCredentialSource;
} {
  const base: AppOptions = {
    projectId: config.FIREBASE_PROJECT_ID,
    storageBucket: config.FIREBASE_STORAGE_BUCKET,
  };

  if (config.FIREBASE_SERVICE_ACCOUNT_PATH !== undefined) {
    return {
      options: {
        ...base,
        credential: cert(config.FIREBASE_SERVICE_ACCOUNT_PATH),
      },
      source: "service-account-file",
    };
  }

  const usesEmulators =
    config.FIREBASE_AUTH_EMULATOR_HOST !== undefined ||
    config.FIRESTORE_EMULATOR_HOST !== undefined ||
    config.FIREBASE_STORAGE_EMULATOR_HOST !== undefined;
  if (usesEmulators) {
    return { options: base, source: "emulators" };
  }

  return {
    options: { ...base, credential: applicationDefault() },
    source: "application-default",
  };
}
