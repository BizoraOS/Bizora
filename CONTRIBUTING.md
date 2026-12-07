# Contributing to StellarOS

Thanks for helping build StellarOS. This guide covers how to get set up, how to
name branches and commits, and what a pull request needs before review.

Read [AGENTS.md](AGENTS.md) too. It holds the non-negotiable rules (strict
TypeScript, zod at every boundary, `businessId` scoping, no secrets in code,
humans approve every payment). They apply to everyone, not just AI agents.

## Setup

Follow the [Quick start](README.md#quick-start) in the README. You need Node
26.14.0 (`.nvmrc`) and pnpm 12.26.0. `pnpm install` also installs the git
hooks:

- **pre-commit** runs ESLint and Prettier on staged files.
- **commit-msg** rejects messages that are not Conventional Commits.

Never bypass them with `--no-verify`. Fix the problem instead.

## Branches

Branch from `main` and name the branch after the kind of change:

| Prefix   | Use for                           | Example                        |
| -------- | --------------------------------- | ------------------------------ |
| `feat/`  | New user-facing functionality     | `feat/invoice-pdf-export`      |
| `fix/`   | Bug fixes                         | `fix/usdc-rounding-on-refunds` |
| `chore/` | Tooling, dependencies, config, CI | `chore/bump-next-16-6`         |
| `docs/`  | Documentation only                | `docs/firestore-data-model`    |

Use lowercase kebab-case after the prefix. Keep one concern per branch.

## Commits

Commits follow [Conventional Commits](https://www.conventionalcommits.org/),
enforced by commitlint (`@commitlint/config-conventional`):

```
<type>(<optional scope>): <subject in imperative mood>

<optional body, wrapped at 100 characters>

<optional footer, e.g. BREAKING CHANGE: ... or Refs: #123>
```

**Types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`,
`build`, `ci`, `chore`, `revert`.
**Scopes** are optional and usually a workspace: `web`, `api`, `ui`, `types`,
`utils`, `stellar`, `config`, `contracts`, `infra`.

Examples:

```
feat(api): add POST /invoices with zod-validated body
fix(utils): keep sign when formatting negative USDC amounts
docs: explain the Firestore tenancy model
refactor(web): move invoice table into features/invoices
test(types): cover MoneySchema edge cases
build(api): cache pnpm store in the Dockerfile
ci: run contract tests on pull requests
chore: bump typescript-eslint to 8.75.0
feat(api)!: require businessId on every invoice route

BREAKING CHANGE: clients must send the X-Business-Id header.
```

Rules commitlint enforces: the type must be lowercase and from the list above,
the subject must not be empty or end with a period, and header and body lines
must stay under 100 characters.

## Pull requests

Open the PR against `main`. CI runs install, lint, typecheck, test and build.
It must be green before review.

### Checklist

- [ ] The branch name and every commit follow the conventions above.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build` pass locally.
- [ ] New logic has tests (Vitest, colocated as `*.test.ts`).
- [ ] No `any`, no `@ts-ignore`, and every external input is validated with zod.
- [ ] Every Firestore read or write is scoped by `businessId` from the
      authenticated session.
- [ ] No secrets, keys or real customer data in code, logs, fixtures or
      screenshots.
- [ ] Nothing lets an AI agent sign or submit a Stellar transaction without
      human approval.
- [ ] Money uses `Money` and `@stellaros/utils` helpers, never floats.
- [ ] UI uses theme tokens (no raw colors), works in light and dark, and any new
      shared component is added to `/dev/components`.
- [ ] New env vars are added to the schema and to `.env.example` with a
      comment.
- [ ] Docs, `AGENTS.md` or an ADR in `docs/decisions/` are updated if behavior,
      conventions or architecture changed.
- [ ] The PR description explains **what** changed and **why**, and how it was
      tested.

Keep PRs small and focused. A reviewer should be able to read one in a single
sitting.
