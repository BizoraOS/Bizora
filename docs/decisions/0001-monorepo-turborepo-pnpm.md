# 0001. Use a Turborepo + pnpm monorepo

- **Status:** Accepted
- **Date:** 2026-12-06

## Context

StellarOS has a web app, an API, Soroban contracts and code shared between
them: money types, validation schemas, Stellar helpers and UI components.
The same `Money` or `ApiError` shape must mean the same thing on both sides
of the wire. We are a small team that wants one place to change things, one
CI pipeline, and atomic commits across frontend and backend.

## Decision

One repository, structured as a **pnpm workspace** (`apps/*`, `services/*`,
`packages/*`) orchestrated by **Turborepo**.

- Internal packages are `@stellaros/*`, linked with `workspace:*`.
- Shared versions live once in the pnpm `catalog:`.
- Turborepo runs `build`, `dev`, `lint`, `typecheck`, `test` and `clean`
  across workspaces in dependency order (`^build`) and caches the results.
- Shared tsconfig, ESLint, Prettier and tsdown configs live in
  `packages/config`, and every workspace extends them.
- Soroban contracts (Rust) live in `contracts/` as a Cargo workspace, outside
  the pnpm graph.

## Consequences

- A change to a shared schema is one PR that updates web and api together,
  and the type checker catches every consumer.
- One toolchain, one lockfile, one set of lint and format rules.
- Turborepo caching keeps CI and local builds fast as the repo grows.
- Cost: library packages need a build step before dependents can typecheck
  (handled by `^build`). Tooling issues hit everyone at once (e.g. the pnpm 12
  and Windows tinyexec issues we worked around).
- Cost: the repo needs discipline about boundaries. The dependency rules are
  in [folder-structure.md](../architecture/folder-structure.md).

## Alternatives considered

- **Separate repositories** for web, api and shared code: version drift
  between published packages, and cross-cutting changes need several PRs.
- **Nx:** more powerful generators and graph tooling, but more configuration
  and conventions than we need. Turborepo stays close to plain
  `package.json` scripts.
- **npm or Yarn workspaces:** pnpm's strict `node_modules` catches undeclared
  dependencies, and its catalogs and build-script approvals add supply-chain
  safety.
