# AGENTS.md

The permanent briefing for any AI agent (or human) working on this repository.
Read this file fully before making changes. If something here conflicts with a
request, stop and ask.

---

## 1. Product

**StellarOS** is a production-grade, AI-native operating system for small
businesses. A business uses it to manage:

- **Customers**: contacts, history, notes
- **Invoices**: create, send, track and reconcile
- **Payments**: stablecoin (USDC) payments on the Stellar network
- **Inventory**: stock levels, movements, reorder points
- **Bookkeeping**: ledger entries and reports

AI agents do routine work such as drafting invoices, chasing overdue payments,
categorising transactions and flagging low stock. **Humans stay in control of
money.** Agents propose and humans approve.

The repository is named `Bizora`. The product is named StellarOS.

---

## 2. Tech stack

Versions are pinned to the latest stable releases as of 2026-12-06. Upgrade them
deliberately and in a dedicated commit.

| Area | Technology | Version |
| --- | --- | --- |
| Runtime | Node.js (Active LTS "Lithium") | 26.14.0 |
| Package manager | pnpm (workspaces) | 12.26.0 |
| Monorepo | Turborepo | 2.11.13 |
| Language | TypeScript (strict) | 7.0.x |
| Web app | Next.js (App Router) | 16.5.x |
| UI runtime | React | 19.3.x |
| Styling | Tailwind CSS | 4.3.x |
| Components | shadcn/ui (CLI `shadcn`) | 4.24.x |
| API | NestJS | 12.6.x |
| Validation | zod | 4.6.x |
| Auth | Firebase Authentication (client `firebase`, server `firebase-admin`) | 13.4.x / 14.5.x |
| Database | Cloud Firestore (via `firebase-admin` on the server) | — |
| AI | Vertex AI Gemini via `@google/genai` | 3.7.x |
| Blockchain SDK | `@stellar/stellar-sdk` | 17.5.x |
| Smart contracts | Soroban (Rust), `soroban-sdk` | 30.0.x |
| Contract tooling | `stellar-cli` | 30.0.x |
| Testing (TS) | Vitest | 5.1.x |
| Lint / format | ESLint / Prettier | 10.16.x / 3.10.x |

**Google Cloud:** Cloud Run (hosting for web and api), Vertex AI (Gemini),
Secret Manager (all secrets), Cloud KMS (key encryption, including Stellar
signing keys), Cloud Storage (files and receipts), and Cloud Logging
(structured logs).

---

## 3. Folder map

Each top-level folder has a README that says what belongs there. Keep to this
layout. Do not add new top-level folders without confirming first.

```
.
├── apps/
│   └── web/              Next.js App Router frontend (Tailwind + shadcn/ui)
├── services/
│   └── api/              NestJS backend, deployed to Cloud Run
├── packages/
│   ├── ui/               Shared React components (shadcn-based)
│   ├── types/            Shared TypeScript types and zod schemas
│   ├── utils/            Framework-free helpers (money, dates, ids)
│   ├── config/           Shared tsconfig, eslint and prettier configs
│   └── stellar/          Shared Stellar SDK helpers, used by web and api
├── contracts/            Soroban smart contracts (Rust, Cargo workspace; not a pnpm package)
├── infra/                Firestore rules and indexes, Cloud Run and deployment config
├── docs/
│   ├── architecture/     System overview and data flow
│   ├── database/         Firestore collections, shapes, indexes, tenancy
│   ├── agents/           AI agent behaviour, tools, approval flow
│   ├── api/              API endpoints and contracts
│   ├── design/           UI/UX guidelines
│   ├── roadmap/          Milestones and planned work
│   └── decisions/        Architecture decision records (ADRs)
├── .github/
│   └── workflows/        CI pipelines
├── scripts/              One-off dev and ops scripts
├── AGENTS.md             This file
├── turbo.json            Turborepo task pipeline
├── pnpm-workspace.yaml   Workspace globs (apps/*, services/*, packages/*)
└── package.json          Root scripts; delegates to turbo
```

Dependency direction: `apps/` and `services/` may import `packages/`. Packages
never import from `apps/` or `services/`, and apps and services never import
from each other.

Internal packages are named `@stellaros/<name>`, for example `@stellaros/types`.

---

## 4. Coding rules (non-negotiable)

### TypeScript
- `strict: true` everywhere. Do not weaken any strict flag.
- **No `any`.** Use `unknown` and narrow it. No `as any`, no `@ts-ignore`. Use
  `@ts-expect-error` only with a comment that explains why.
- Prefer types inferred from zod schemas (`z.infer<typeof Schema>`) over
  types declared by hand that duplicate a schema.

### Validation
- **Every external input is validated with zod** at the boundary: HTTP bodies,
  query params, route params, env vars, Firestore reads, webhook payloads,
  AI/LLM outputs and Stellar/Horizon responses that drive business logic.
- Schemas live in `packages/types` when both web and api use them.

### Multi-tenancy (Firestore)
- **Every Firestore document is scoped by `businessId`.** Store tenant data
  under `businesses/{businessId}/...` and give every document a `businessId`
  field.
- Take `businessId` from the authenticated session (verified Firebase ID token
  plus membership check), **never from client-supplied input alone**.
- Every query filters by `businessId`. Firestore security rules must enforce the
  same boundary. A query that can return another business's data is a
  critical bug.

### Secrets
- **Never log secrets and never commit them.** This covers API keys, service
  account JSON, Stellar secret keys (`S...`), Firebase admin credentials, tokens
  and `.env` files.
- Secrets come from Google Secret Manager at runtime. For local development use
  an untracked `.env.local`. Commit only `.env.example` with placeholder values.
- Stellar signing keys are encrypted with Cloud KMS and never leave the server.
- Logs are structured JSON for Cloud Logging. Redact tokens, keys and personal
  data before logging.

### AI agents and money
- **AI agents never sign or submit a Stellar transaction without explicit
  human approval.** An agent may *build* an unsigned transaction and propose
  it. A human must approve it in the UI before the server signs it.
- Record every approval with who approved, when, the transaction hash and the
  businessId.
- Treat LLM output as untrusted input and validate it with zod before acting
  on it.

### General
- Keep changes small and focused, with one concern per commit.
- Do not add dependencies, linters or structural patterns without confirming
  first.
- Use Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`,
  `test:`.

---

## 5. Commands

Run these from the repo root. Use the Node version in `.nvmrc` (`nvm use`) and
pnpm 12 (`corepack enable`).

| Task | Command |
| --- | --- |
| Install | `pnpm install` |
| Dev (all apps) | `pnpm dev` |
| Dev (one app) | `pnpm --filter <name> dev` |
| Lint | `pnpm lint` |
| Typecheck | `pnpm typecheck` |
| Test | `pnpm test` |
| Build | `pnpm build` |
| Build contracts | `stellar contract build` (in `contracts/`) |
| Test contracts | `cargo test` (in `contracts/`) |

Every root script delegates to `turbo run <task>`, which runs the same-named
script in each workspace package.
