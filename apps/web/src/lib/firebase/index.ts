import {
  type FirebaseApp,
  type FirebaseOptions,
  getApp,
  getApps,
  initializeApp,
} from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage } from "firebase/storage";
import { env } from "@/lib/env";

/*
 * Firebase client SDK, initialised once per browser (and per server process when a
 * client component renders on the server). Import from client components:
 *   import { auth, db, storage } from "@/lib/firebase";
 * Ports must match infra/firebase.json. Setup: docs/architecture/firebase.md.
 */

export const EMULATOR_PORTS = {
  auth: 9099,
  firestore: 8080,
  storage: 9199,
} as const;

const options: FirebaseOptions = {
  apiKey: env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: env.NEXT_PUBLIC_FIREBASE_APP_ID,
  storageBucket: env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
};

/** True under `next dev` unless NEXT_PUBLIC_FIREBASE_EMULATORS=off. Never in production builds. */
export const usingEmulators =
  env.NODE_ENV === "development" && env.NEXT_PUBLIC_FIREBASE_EMULATORS === "on";

// Reuse the existing app across hot reloads instead of initialising twice.
export const firebaseApp: FirebaseApp =
  getApps().length > 0 ? getApp() : initializeApp(options);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const storage = getStorage(firebaseApp);

// connect*Emulator may only run once per instance; a global flag survives hot reloads.
const flags = globalThis as typeof globalThis & {
  __stellarosFirebaseEmulators?: boolean;
};

if (usingEmulators && !flags.__stellarosFirebaseEmulators) {
  const host = env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST;
  connectAuthEmulator(auth, `http://${host}:${String(EMULATOR_PORTS.auth)}`, {
    disableWarnings: true,
  });
  connectFirestoreEmulator(db, host, EMULATOR_PORTS.firestore);
  connectStorageEmulator(storage, host, EMULATOR_PORTS.storage);
  flags.__stellarosFirebaseEmulators = true;
}
