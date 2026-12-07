# Coding standards

These standards expand on the rules in [AGENTS.md](../AGENTS.md). Most are
enforced by tooling (TypeScript strict mode, the shared ESLint configs,
Prettier, commitlint). The rest are checked in review.

## TypeScript

- **Strict everywhere.** Every workspace extends `packages/config/tsconfig/*`,
  which turns on `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`,
  `noImplicitReturns` and `noFallthroughCasesInSwitch`. Never weaken a flag
  locally.
- **No `any`.** Use `unknown` and narrow it. `as any`, `@ts-ignore` and unsafe
  member access fail lint (`typescript-eslint` `strictTypeChecked`). Use
  `@ts-expect-error` only with a comment explaining why.
- **Types come from schemas.** Define the zod schema once and infer the type:

  ```ts
  export const MoneySchema = z.object({
    amount: z.string(),
    currency: z.string(),
  });
  export type Money = z.infer<typeof MoneySchema>;
  ```

- **Validate at the boundary, trust inside.** Parse HTTP input, env vars,
  Firestore reads, webhook payloads, LLM output and Stellar responses with zod
  where they enter the system. Code behind that boundary works with typed
  values.
- **Type-only imports** use `import type` (enforced).
- **Prefer** `readonly` data, discriminated unions over boolean flags, and
  exhaustive `switch` statements over `if` chains on unions.
- **Money is never a `number`.** Use `Money` and the `@stellaros/utils` helpers
  (`addMoney`, `formatMoney`, …).

## Naming

| Thing                                        | Convention                                                        | Example                                            |
| -------------------------------------------- | ----------------------------------------------------------------- | -------------------------------------------------- |
| Files and folders                            | kebab-case                                                        | `invoice-table.tsx`, `request-id.middleware.ts`    |
| NestJS files                                 | `<name>.<kind>.ts`                                                | `invoices.controller.ts`, `zod-validation.pipe.ts` |
| React components, classes, types, interfaces | PascalCase                                                        | `InvoiceTable`, `AppConfig`                        |
| Functions, variables, hooks                  | camelCase (hooks start with `use`)                                | `formatMoney`, `useInvoices`                       |
| zod schemas                                  | PascalCase + `Schema`                                             | `MoneySchema`, `CreateInvoiceSchema`               |
| Module-level constants                       | SCREAMING_SNAKE_CASE                                              | `MS_PER_DAY`, `APP_CONFIG`                         |
| Env vars                                     | SCREAMING_SNAKE_CASE, `NEXT_PUBLIC_` only for browser-safe values | `CORS_ORIGINS`                                     |
| API error codes                              | SCREAMING_SNAKE_CASE                                              | `VALIDATION_FAILED`, `INVOICE_ALREADY_PAID`        |
| Tests                                        | `<file>.test.ts`, next to the code                                | `money.test.ts`                                    |
| Workspace packages                           | `@stellaros/<name>`                                               | `@stellaros/utils`                                 |

Name things after the domain (`invoice`, `customer`, `ledgerEntry`), not the
implementation (`dataObj`, `helper2`).

## Error handling

### API

- Throw Nest `HttpException`s. For a domain-specific code, pass
  `{ code, message, details }`:

  ```ts
  throw new ConflictException({
    code: "INVOICE_ALREADY_PAID",
    message: "This invoice has already been paid.",
  });
  ```

- The global `AllExceptionsFilter` turns every error into
  `{ error: { code, message, details?, requestId } }` (`ApiError` in
  `@stellaros/types`). Do not build error responses by hand.
- Unexpected errors become `500 INTERNAL_ERROR` with a generic message. The
  real error and stack go to the logs only. Never put internals, stack traces
  or secrets in a response.
- Validation errors come from `ZodValidationPipe` as `400 VALIDATION_FAILED`
  with per-field `details`.
- Do not catch errors just to log and rethrow. Catch only to add context or to
  recover.

### Web

- Parse API errors with `ApiErrorSchema`. Show `message` to the user and keep
  `requestId` available, e.g. "Something went wrong (ref: 3fK9…)".
- Use route `error.tsx` boundaries for unexpected failures, and toasts
  (`toast` from `@stellaros/ui/components/sonner`) for recoverable ones.
- Never swallow a rejected promise. Floating promises fail lint; use `void`
  only when ignoring the result is intended.

## Logging

- **API:** use Nest's `Logger` (`new Logger(MyService.name)`). It is backed by
  pino and writes JSON with a Cloud Logging `severity` and the request's
  `requestId` on every line inside a request.
- **Levels:** `error` for failures that need attention, `warn` for
  recoverable or suspicious situations, `info` for business events
  (`invoice.sent`), `debug` for diagnostics (off in production).
- **Log events with structured fields**, not prose with values mixed in:

  ```ts
  this.logger.log({ invoiceId, businessId }, "invoice.sent");
  ```

- **Never log** secrets, tokens, Stellar secret keys, full card or bank
  numbers, or personal data beyond ids. `Authorization` and cookies are
  redacted automatically; anything else is your responsibility.
- **Web:** no `console.log` in committed code.

## Testing

- **Vitest**, zero-config, with test files colocated as `src/**/*.test.ts`.
  Run them with `pnpm test` (all) or `pnpm --filter @stellaros/utils test`.
- **What to test:** pure logic exhaustively (money, dates, schemas,
  permission checks), and edge cases (negative amounts, currency mismatch,
  empty input, the boundaries of every validation rule).
- **Test behavior, not implementation.** Assert on outputs and observable
  effects, not private calls.
- Every bug fix comes with a test that fails without the fix.
- Tests must be deterministic: no real network, clock or randomness without
  control (`vi.useFakeTimers()`, injected ids).
- **Status:** `packages/*` have suites. API (Nest testing module + supertest)
  and web (component tests) test setups are still to be added. Add them with
  the first feature that needs them.

## Formatting and linting

Prettier (defaults) and the shared ESLint configs run on staged files before
every commit, and in CI. Do not argue with the formatter. If a lint rule is
wrong for the whole repo, change it in `packages/config` with a comment
explaining why. Never disable rules inline without a reason.
