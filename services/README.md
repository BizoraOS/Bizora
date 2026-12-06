# services

Backend services deployed on their own.

- `api/`: NestJS API deployed to Cloud Run. It verifies Firebase ID tokens, owns
  all Firestore access, and builds and signs Stellar transactions after a human
  approves them.

Services use the shared `packages/*` code and never import from `apps/`.
