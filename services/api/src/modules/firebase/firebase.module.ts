import { Global, Logger, Module } from "@nestjs/common";
import { type App, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { APP_CONFIG, type AppConfig } from "../../config/env.js";
import { firebaseAppOptions } from "./firebase-options.js";
import {
  FIREBASE_APP,
  FIREBASE_AUTH,
  FIREBASE_STORAGE,
  FIRESTORE,
} from "./firebase.tokens.js";

const APP_NAME = "stellaros-api";

/**
 * Firebase Admin SDK as global providers. Inject by token:
 *   constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}
 * Types come from "firebase-admin/firestore" (Firestore), "/auth" (Auth), "/storage" (Storage).
 */
@Global()
@Module({
  providers: [
    {
      provide: FIREBASE_APP,
      inject: [APP_CONFIG],
      useFactory: (config: AppConfig): App => {
        // Reuse the app if the module is created twice (e.g. in tests).
        const existing = getApps().find((app) => app.name === APP_NAME);
        if (existing) return existing;

        const { options, source } = firebaseAppOptions(config);
        new Logger("FirebaseModule").log(
          { projectId: config.FIREBASE_PROJECT_ID, credentials: source },
          "Firebase Admin initialised",
        );
        return initializeApp(options, APP_NAME);
      },
    },
    {
      provide: FIREBASE_AUTH,
      inject: [FIREBASE_APP],
      useFactory: (app: App) => getAuth(app),
    },
    {
      provide: FIRESTORE,
      inject: [FIREBASE_APP],
      useFactory: (app: App) => getFirestore(app),
    },
    {
      provide: FIREBASE_STORAGE,
      inject: [FIREBASE_APP],
      useFactory: (app: App) => getStorage(app),
    },
  ],
  exports: [FIREBASE_APP, FIREBASE_AUTH, FIRESTORE, FIREBASE_STORAGE],
})
export class FirebaseModule {}
