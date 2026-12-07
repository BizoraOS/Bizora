# Firebase setup

- **Status:** SDKs configured in both apps; emulators configured. Auth pages,
  data access and rules for new collections come later.
- **Related:** [system architecture](system-architecture.md),
  [Firestore schema](../database/firestore-schema.md),
  [ADR 0006](../decisions/0006-web-reads-firestore-directly.md),
  [development guide](../development-guide.md).

## What lives where

| Piece             | Location                             | Notes                                                                                            |
| ----------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Web client SDK    | `apps/web/src/lib/firebase/index.ts` | Exports `firebaseApp`, `auth`, `db` (Firestore), `storage`, `usingEmulators`                     |
| API Admin SDK     | `services/api/src/modules/firebase/` | Global `FirebaseModule`; inject `FIREBASE_APP`, `FIREBASE_AUTH`, `FIRESTORE`, `FIREBASE_STORAGE` |
| Emulator config   | `infra/firebase.json`                | Auth :9099, Firestore :8080, Storage :9199, Emulator UI :4000                                    |
| Firestore rules   | `infra/firestore.rules`              | Deny by default; per-collection reads by role; no client writes (tested in `infra/tests`)        |
| Firestore indexes | `infra/firestore.indexes.json`       | Matches the documented queries                                                                   |
| Storage rules     | `infra/storage.rules`                | Deny all; files move through API-issued signed URLs                                              |

## Projects and environments

| Environment | Firebase project                                                                                   | Credentials (API)                                                            | Web config                       |
| ----------- | -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------------- |
| Local       | `demo-stellaros` (a **demo project**: emulators only, no cloud resources, cannot reach production) | none needed with emulators; optional service-account file for a real project | `.env.local` from `.env.example` |
| Staging     | `stellaros-staging` (to create)                                                                    | Application Default Credentials (Cloud Run service account)                  | Staging web app config           |
| Production  | `stellaros-prod` (to create)                                                                       | Application Default Credentials                                              | Production web app config        |

Create the staging and production projects in the Firebase console (Auth with
Email/Password and Google providers, Firestore in Native mode, and Storage),
then register a web app in each to get the `NEXT_PUBLIC_FIREBASE_*` values.

## Web (client SDK)

```ts
"use client";
import { auth, db, storage } from "@/lib/firebase";
```

- **Initialised once:** it reuses the existing app (`getApps()`) across hot
  reloads and imports.
- **Config comes only from validated env** (`src/lib/env.ts`):
  `NEXT_PUBLIC_FIREBASE_API_KEY`, `…_AUTH_DOMAIN`, `…_PROJECT_ID`, `…_APP_ID`
  and `…_STORAGE_BUCKET`. These identify the project and are public by
  design. Security comes from the rules, App Check and the API, not from
  hiding them.
- **Emulators:** under `next dev`, it connects to Auth, Firestore and Storage
  emulators automatically, at `NEXT_PUBLIC_FIREBASE_EMULATOR_HOST` (default
  `127.0.0.1`).
  - Opt out with `NEXT_PUBLIC_FIREBASE_EMULATORS=off`, e.g. to use the
    staging project locally.
  - Production builds never connect, because `NODE_ENV` is `production`.
- Use it from client components. Server-side data access goes through the API.

## API (Admin SDK)

```ts
import { Inject, Injectable } from "@nestjs/common";
import type { Firestore } from "firebase-admin/firestore";
import { FIRESTORE } from "../firebase/firebase.tokens.js";

@Injectable()
export class CustomersService {
  constructor(@Inject(FIRESTORE) private readonly db: Firestore) {}
}
```

`FirebaseModule` is global and initialises one named app (`stellaros-api`).
It chooses credentials in this order (`firebase-options.ts`) and logs which
one it used at startup:

1. **`FIREBASE_SERVICE_ACCOUNT_PATH`** is a service-account JSON file, for
   local development against a _real_ project only. Env validation
   **rejects it when `NODE_ENV=production`**. Keep the file outside the repo
   or in a git-ignored path; never commit it.
2. **Emulators.** When any of `FIREBASE_AUTH_EMULATOR_HOST`,
   `FIRESTORE_EMULATOR_HOST` or `FIREBASE_STORAGE_EMULATOR_HOST` is set, no
   credentials are needed. The Admin SDK reads these variables itself.
   Validation **rejects them in production**.
3. **Application Default Credentials** otherwise: on Cloud Run, the service's
   own service account. Grant it only what it needs (Firestore user,
   Storage object admin on the app bucket, Firebase Auth admin). No key files
   exist in production.

Required API variables: `FIREBASE_PROJECT_ID` and `FIREBASE_STORAGE_BUCKET`
(see `services/api/.env.example`).

## Emulators

**Requires Java 21+** (the emulators are Java). Then, from the repo root:

```sh
pnpm emulators       # Auth :9099, Firestore :8080, Storage :9199, UI http://127.0.0.1:4000
pnpm dev             # in another terminal: web and api connect automatically
```

- The project id is `demo-stellaros`, matching both `.env.example` files.
- Emulator data is in memory and is lost when the emulators stop. A seed
  script is planned (`scripts/`, roadmap task 1).
- **Rules tests** run separately and start their own Firestore emulator:
  `pnpm --filter @stellaros/infra test`. CI runs them on every PR.

## Deploying rules and indexes

Rules and indexes are deployed from `infra/` with the Firebase CLI (installed
as a dev dependency of `@stellaros/infra`):

```sh
cd infra
pnpm exec firebase deploy --only firestore:rules,firestore:indexes,storage --project stellaros-staging
```

Deploy to staging first, run the rules tests, then production. A CI deploy job
is planned with the deploy pipeline (roadmap task 6).

## Troubleshooting

| Symptom                                                                             | Fix                                                                                                                          |
| ----------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `pnpm emulators` fails: "requires Java 21" / `UnsupportedClassVersionError`         | Install a JDK 21+ (e.g. Temurin) and make sure `java -version` shows it                                                      |
| Web: `auth/network-request-failed` in development                                   | The emulators aren't running. Run `pnpm emulators`, or set `NEXT_PUBLIC_FIREBASE_EMULATORS=off` to use a real project        |
| Web: "Firestore has already been started and its settings can no longer be changed" | A second Firebase instance was created. Import only from `@/lib/firebase`, never call `initializeApp` elsewhere              |
| API: `Invalid environment variables … FIREBASE_PROJECT_ID`                          | Copy the Firebase block from `services/api/.env.example` into `.env`                                                         |
| API: "Could not load the default credentials" against a real project locally        | Set `FIREBASE_SERVICE_ACCOUNT_PATH`, or run `gcloud auth application-default login`                                          |
| Emulator port already in use                                                        | Another emulator is running. Stop it, or change the port in `infra/firebase.json` **and** `EMULATOR_PORTS` in the web client |
