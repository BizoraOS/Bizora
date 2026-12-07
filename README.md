# StellarOS

**The AI-native operating system for small businesses.** StellarOS brings
customers, invoices, payments, inventory and bookkeeping into one calm
workspace. AI agents handle the routine work, and customers can pay in USDC
on the Stellar network.

- **Customers & invoices**: create, send, track and reconcile.
- **Stablecoin payments**: USDC on Stellar, settled in seconds for a fraction
  of a cent.
- **Inventory & bookkeeping**: stock levels, reorder points, ledger entries
  and reports.
- **AI agents with a human in the loop**: agents draft invoices, chase overdue
  payments and categorise transactions. They never move money without your
  approval.

<!-- Screenshot placeholder: add docs/assets/dashboard.png once the dashboard ships. -->

> 📸 _Dashboard screenshot coming soon._

> **Status:** early development. The monorepo, web app shell, API foundation,
> shared packages and design system are in place. Business features are next.

## Prerequisites

| Tool    | Version                     | Notes                                                                                    |
| ------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| Node.js | 26.14.0 (LTS, see `.nvmrc`) | [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm) recommended |
| pnpm    | 12.26.0                     | Node 26 no longer ships Corepack, so install it with npm                                 |
| Git     | any recent version          |                                                                                          |
| Docker  | optional                    | only to build the API container image                                                    |
| Java    | 21+ (e.g. Temurin)          | only for the Firestore emulator, which `pnpm test` uses for the security rules tests     |

## Quick start

From a fresh clone to a running app:

```sh
git clone https://github.com/BizoraOS/StellarOS.git
cd StellarOS
nvm install                       # installs and uses the Node version in .nvmrc
npm install -g pnpm@12.26.0
pnpm install                      # also installs the git hooks
cp apps/web/.env.example apps/web/.env.local
cp services/api/.env.example services/api/.env
pnpm dev
```

Then open:

| URL                                  | What                                         |
| ------------------------------------ | -------------------------------------------- |
| http://localhost:3000                | Web app                                      |
| http://localhost:3000/dev/components | Component gallery, light and dark (dev only) |
| http://localhost:3001/health         | API health check                             |
| http://localhost:3001/docs           | API docs (Swagger, non-production only)      |

The example env files hold placeholder values that are enough to boot locally.
See the [development guide](docs/development-guide.md) for real configuration.

## Common commands

| Command          | What it does                            |
| ---------------- | --------------------------------------- |
| `pnpm dev`       | Run every app and package in watch mode |
| `pnpm build`     | Production build of everything          |
| `pnpm lint`      | ESLint across the monorepo              |
| `pnpm typecheck` | TypeScript across the monorepo          |
| `pnpm test`      | Vitest suites                           |
| `pnpm format`    | Prettier                                |

## Tech stack

Turborepo + pnpm · Next.js 16 (App Router) · Tailwind CSS 4 + shadcn/ui ·
NestJS 12 · Firebase Auth + Firestore · Google Cloud (Cloud Run, Vertex AI
Gemini, Secret Manager, Cloud KMS, Cloud Storage, Cloud Logging) · Stellar SDK
and Soroban smart contracts (Rust) · TypeScript, zod, Vitest.

## Documentation

- [Architecture overview](docs/architecture/overview.md)
- [Folder structure](docs/architecture/folder-structure.md)
- [Development guide](docs/development-guide.md): env vars, emulators,
  common tasks, troubleshooting
- [Coding standards](docs/coding-standards.md)
- [Architecture decisions](docs/decisions/)
- [Contributing](CONTRIBUTING.md)
- [AGENTS.md](AGENTS.md): the rulebook for AI agents (and humans) working in
  this repo
