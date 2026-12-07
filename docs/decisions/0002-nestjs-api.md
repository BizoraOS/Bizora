# 0002. Use NestJS for the API

- **Status:** Accepted
- **Date:** 2026-12-06

## Context

The API is the only trusted component. It verifies identity, enforces
tenancy, runs AI agents, and builds and signs Stellar transactions. It will
grow to many domains (customers, invoices, payments, inventory, ledger,
agents) worked on by several people and AI agents at once. It needs
consistent structure, cross-cutting concerns applied in one place, and a
container that runs well on Cloud Run.

Next.js route handlers could serve an API, but they would mix trusted
money-moving code into the frontend deployment and have no module system for
a large backend.

## Decision

A separate **NestJS 12** service in `services/api` (ESM, Express adapter),
deployed to Cloud Run from a multi-stage Docker image.

Cross-cutting concerns are global and implemented once:

- a zod **config module** that fails fast on invalid env;
- a global **`ZodValidationPipe`** with `zodDto()`, so DTOs are zod schemas,
  consistent with the rest of the repo (no class-validator);
- an **exception filter** that always returns
  `{ error: { code, message, details?, requestId } }`;
- **pino** JSON logging (via nestjs-pino) with Cloud Logging severities and a
  `requestId` on every line;
- **helmet**, a **CORS** allowlist, and **rate limiting** with
  @nestjs/throttler;
- **Swagger** at `/docs` outside production, and `GET /health`.

Features go in `src/modules/<feature>`; shared plumbing goes in
`src/common`.

## Consequences

- Modules, dependency injection, guards, pipes and filters give every feature
  the same shape, which makes the code easy for humans and AI agents to
  extend.
- Security- and money-critical code is isolated from the browser-facing app
  and can be scaled, secured and audited on its own.
- Cost: two deployables instead of one, and CORS between them.
- Cost: Nest relies on legacy decorators and `emitDecoratorMetadata`, and
  declares options as classes. One typescript-eslint rule is disabled in the
  Nest preset for that reason.
- Cost: no maintained zod integration supports Nest 12 yet (`nestjs-zod`
  targets Nest ≤ 11), so we own a small pipe. Swagger schemas for zod DTOs
  will need `z.toJSONSchema` wiring later.

## Alternatives considered

- **Next.js route handlers / server actions only:** fewer moving parts, but
  this would put signing and agent logic in the frontend deploy, with weaker
  structure for a large backend.
- **Fastify or Hono, hand-rolled:** lighter and faster, but every convention
  (DI, guards, validation, errors) would be ours to build and keep
  consistent.
- **Firebase Cloud Functions:** convenient with Firestore, but cold starts, a
  per-function sprawl and weaker local tooling for a large API. Cloud Run gives
  us containers with no lock-in.
