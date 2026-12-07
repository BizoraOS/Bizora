# Architecture overview

StellarOS is a multi-tenant web application. A Next.js frontend talks to a
NestJS API, both on Google Cloud Run. The web reads the user's own business
data directly from Firestore under security rules. Every write, AI call and
Stellar action goes through the API ([ADR 0006](../decisions/0006-web-reads-firestore-directly.md)).
The detailed design is in [system architecture](system-architecture.md).

> **Status (2026-12-07):** the web app shell, API foundation (config,
> validation, errors, logging, health), shared packages and design system are
> built. Firebase Auth, Firestore, Vertex AI, Stellar and Cloud KMS are the
> target design described here and are **not wired up yet**. Sections below
> say "planned" where that applies.

## System diagram

```mermaid
flowchart LR
  user([Business owner / staff])

  subgraph gcp["Google Cloud"]
    subgraph run["Cloud Run"]
      web["apps/web<br/>Next.js 16 (App Router)"]
      api["services/api<br/>NestJS 12"]
    end
    firestore[("Firestore<br/>businesses/{businessId}/…")]
    vertex["Vertex AI<br/>Gemini"]
    kms["Cloud KMS<br/>key encryption"]
    secrets["Secret Manager"]
    storage[("Cloud Storage<br/>receipts, PDFs")]
    logging["Cloud Logging"]
  end

  auth["Firebase Auth"]

  subgraph stellar["Stellar network"]
    horizon["Horizon / Soroban RPC"]
    contracts["Soroban contracts<br/>(contracts/, Rust)"]
  end

  user -->|HTTPS| web
  web -->|sign-in| auth
  web -->|"REST + Firebase ID token<br/>X-Request-Id"| api
  api -->|verify ID token| auth
  api -->|"read/write, scoped by businessId"| firestore
  api -->|"prompts, tool calls<br/>(proposals only)"| vertex
  api -->|"decrypt signing key<br/>after human approval"| kms
  api -->|runtime secrets| secrets
  api --> storage
  api -->|"build, sign, submit tx"| horizon
  horizon --- contracts
  api -.->|"JSON logs (severity, requestId)"| logging
  web -.-> logging
```

## Components

| Component                      | Role                                                                                                                                                                                                             | Status                                                                       |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **apps/web**                   | Next.js App Router UI. It renders pages, signs users in with Firebase Auth, and calls the API with the user's ID token. It holds no secrets: all its env vars are `NEXT_PUBLIC_*`.                               | Shell, theme, component gallery built                                        |
| **services/api**               | NestJS on Cloud Run. It is the single trusted backend: it verifies tokens, enforces tenancy, validates every input with zod, runs AI agents, and builds and signs Stellar transactions.                          | Foundation built: config, `/health`, errors, logging, rate limiting, Swagger |
| **packages/**                  | Shared code: `types` (zod schemas such as `Money` and `ApiError`), `utils` (money math, dates, ids), `ui` (shadcn components and theme), `stellar` (SDK helpers), `config` (tsconfig, ESLint, Prettier, tsdown). | `types`, `utils`, `ui` built; `stellar` empty                                |
| **Firestore**                  | System of record. Tenant data lives under `businesses/{businessId}/…`, and security rules enforce the same boundary.                                                                                             | Planned                                                                      |
| **Firebase Auth**              | Identity. The web app signs in; the API verifies the ID token and checks business membership.                                                                                                                    | Planned                                                                      |
| **Vertex AI (Gemini)**         | Powers agents that draft invoices, chase payments and categorise transactions. Agents **propose**; they never execute money movement.                                                                            | Planned                                                                      |
| **Stellar**                    | USDC payments. The API builds transactions, a human approves them in the UI, then the API signs (key from KMS) and submits. Soroban contracts live in `contracts/`.                                              | Planned                                                                      |
| **Cloud KMS / Secret Manager** | KMS encrypts Stellar signing keys; Secret Manager holds runtime secrets. Nothing secret is in code or env files.                                                                                                 | Planned                                                                      |
| **Cloud Logging**              | Receives the API's structured JSON logs (pino, `severity`, `requestId`).                                                                                                                                         | Log format built                                                             |

## Key flows

### Request lifecycle (built)

1. The web app calls the API. It may send `X-Request-Id`, otherwise the API
   generates one (`createId()`).
2. Helmet, CORS (allowlist from `CORS_ORIGINS`) and the rate limiter run first.
3. The global `ZodValidationPipe` validates DTOs. The handler runs.
4. Any error becomes `{ error: { code, message, details?, requestId } }`
   (`ApiError` in `@stellaros/types`). Internals are logged, never returned.
5. Every log line for the request carries the same `requestId`, so a user's
   error report can be matched to the server logs.

### Paying an invoice in USDC (planned)

```mermaid
sequenceDiagram
  actor Owner
  participant Web as apps/web
  participant API as services/api
  participant AI as Vertex AI
  participant KMS as Cloud KMS
  participant XLM as Stellar

  API->>AI: "Which invoices are overdue?" (agent run)
  AI-->>API: Proposal: pay supplier invoice INV-1043, 450 USDC
  API->>API: Build UNSIGNED transaction, store proposal
  API-->>Web: Pending approval
  Owner->>Web: Review amount, recipient, memo
  Web->>API: Approve (ID token)
  API->>API: Verify user, businessId, proposal unchanged
  API->>KMS: Decrypt business signing key
  API->>XLM: Sign + submit transaction
  XLM-->>API: Transaction hash
  API->>API: Record approval (who, when, hash, businessId)
  API-->>Web: Paid ✓
```

The rules behind this flow are in [ADR 0005, key custody](../decisions/0005-stellar-key-custody.md).

## Cross-cutting rules

- **Tenancy:** every document is scoped by a `businessId` that comes from the
  verified session, never from the request body alone.
- **Validation:** zod at every boundary (HTTP, env, Firestore reads, LLM
  output, Horizon responses).
- **Money:** integer minor-unit strings (`Money`), BigInt math, no floats.
- **Humans approve money:** agents propose, people approve, and only the API
  signs.

See [folder structure](folder-structure.md) for where each piece lives, and
[`docs/decisions/`](../decisions/) for why.
