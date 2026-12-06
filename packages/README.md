# packages

Internal libraries shared by `apps/` and `services/`, published to the workspace
as `@stellaros/<name>`.

- `ui/`: shared React components built on shadcn/ui.
- `types/`: shared TypeScript types and zod schemas, the single source of truth
  for data shapes.
- `utils/`: framework-free helpers for money, dates and ids. No React, NestJS or
  Firebase imports.
- `config/`: shared `tsconfig`, ESLint and Prettier configs.
- `stellar/`: shared `@stellar/stellar-sdk` helpers used by web and api.

Packages may depend on each other, but never on `apps/` or `services/`.
