# Draft issues: Stellar Wave Program

Draft for review: 15 issues for outside contributors (5 good first issue,
6 medium, 4 hard). After approval, each `## ` section below becomes one GitHub
issue. The heading is the title, `Labels:` sets the labels, and everything else
is the body.

**Sources:** `AGENTS.md`, `docs/roadmap/prd.md`,
`docs/architecture/system-architecture.md`, `docs/database/firestore-schema.md`.
`docs/roadmap/roadmap.md` and `docs/design/design-system.md` don't exist yet.
The UI section of `AGENTS.md` and `packages/ui/src/styles/globals.css` stand in
for the design system, and issue 3 asks a contributor to write the doc.

**Rule for every issue:** it can be started today. Nothing here needs Firebase
Auth, the Firestore integration, Vertex AI or another issue to land first. The
two Soroban issues each create the Cargo workspace if it doesn't exist yet.

Every issue body ends with this footer:

> **Before you start:** read [AGENTS.md](../AGENTS.md) and
> [CONTRIBUTING.md](../CONTRIBUTING.md). Comment on this issue to be assigned.
> Use Conventional Commits, and run `pnpm lint && pnpm typecheck && pnpm test`
> before opening a PR.

---

## 1. Add an EmptyState component to @stellaros/ui

**Labels:** good first issue, frontend

**Context**
Every list in the MVP (customers, invoices, payments, the unmatched-payments
queue) needs a friendly "nothing here yet" state. One shared component keeps
them consistent with our calm, premium style.

**Task**
Create `EmptyState` in `packages/ui` with an optional icon, a title, an
optional description and an optional action (any React node, usually a
`Button`). Add it to the dev component gallery.

**Acceptance criteria**

- [ ] `packages/ui/src/components/empty-state.tsx` exports `EmptyState` with props `icon?`, `title`, `description?`, `action?` and `className?`.
- [ ] It uses theme tokens only (`text-muted-foreground`, `border`, …): no raw colors or hex values.
- [ ] It looks right in both the light and dark panels of `/dev/components`.
- [ ] A gallery section shows two examples: one with an action button, one without.
- [ ] `pnpm --filter @stellaros/ui lint typecheck` and `pnpm --filter @stellaros/web lint typecheck` pass.

**Files to touch**

- `packages/ui/src/components/empty-state.tsx` (new)
- `apps/web/src/app/dev/components/component-gallery.tsx`

---

## 2. Add InvoiceStatusBadge and Money display components to the web app

**Labels:** good first issue, frontend

**Context**
Invoice status (`draft`, `sent`, `partially_paid`, `paid`, `overdue`, `void`)
and amounts appear on almost every screen. They must look identical
everywhere, and money must always go through `formatMoney`, never floats.

**Task**
Add two small presentational components to `apps/web`:
`InvoiceStatusBadge`, which maps `InvoiceStatus` from `@stellaros/types` to a
`Badge` variant and a human label, and `Money`, which renders a `Money` value
with `formatMoney`, tabular numbers and a muted style for zero.

**Acceptance criteria**

- [ ] `InvoiceStatusBadge` covers every value of `InvoiceStatusSchema`, typed so that adding a status without updating the map is a type error.
- [ ] Labels read naturally ("Partially paid", "Overdue"). `overdue` uses the destructive variant and `paid` a calm one.
- [ ] `Money` accepts a `Money` prop and an optional `className`, uses `formatMoney` from `@stellaros/utils`, and applies `tabular-nums`.
- [ ] Both are shown in the gallery: every status, plus USD, USDC, zero and a negative amount.
- [ ] No `any`. Lint and typecheck pass.

**Files to touch**

- `apps/web/src/features/invoices/components/invoice-status-badge.tsx` (new)
- `apps/web/src/components/money.tsx` (new)
- `apps/web/src/app/dev/components/component-gallery.tsx`

---

## 3. Write the design system guide (docs/design/design-system.md)

**Labels:** good first issue, docs

**Context**
StellarOS has a deliberate look: calm neutral grays, one indigo accent, hairline
borders instead of heavy shadows, generous spacing. Today that knowledge is
spread across `globals.css`, `AGENTS.md` and the component gallery.
Contributors need one place to learn it.

**Task**
Write `docs/design/design-system.md` from what is already in the code. Don't
invent new rules: anything you would change goes in a "Proposals" section at
the end.

**Acceptance criteria**

- [ ] Principles: calm, neutral, one accent, borders over shadows, generous spacing.
- [ ] A color token table (`background`, `foreground`, `primary`, `muted`, `accent`, `border`, `destructive`, `chart-1…5`, …) with each token's purpose and its light and dark values, copied from `globals.css`. It must explain that shadcn's `accent` is the neutral hover surface, not the brand color.
- [ ] Typography (Geist Sans and Mono), radius scale and spacing conventions (24px card padding), with Tailwind class examples.
- [ ] Component usage: where components live, how to add one with the shadcn CLI, the gallery at `/dev/components`, and do's and don'ts (e.g. no raw colors, forms use `Field` + react-hook-form + zod).
- [ ] Light/dark: how the theme works (`next-themes`, the `theme-light` class, scoped `.light`/`.dark` panels).
- [ ] Linked from `docs/README.md` and `README.md`.

**Files to touch**

- `docs/design/design-system.md` (new)
- `docs/README.md`, `README.md` (links)

---

## 4. Cover edge cases in @stellaros/utils money and date helpers

**Labels:** good first issue, testing

**Context**
`@stellaros/utils` handles money with BigInt and dates in UTC. Bugs here mean
wrong invoice totals or wrong due dates, so edge cases deserve tests before
features depend on them.

**Task**
Add focused Vitest cases. Fix any bug you find in the same PR, with a test
that fails without the fix.

**Acceptance criteria**

- [ ] `formatMoney`: Nigerian (`en-NG`) and German (`de-DE`) locales; a zero amount; negative USDC; the smallest unit (`"1"`) for JPY, USD and USDC; an unknown currency code throws.
- [ ] `addMoney`, `subtractMoney`, `compareMoney`: amounts beyond `Number.MAX_SAFE_INTEGER` stay exact; currency mismatch throws for each.
- [ ] `multiplyMoney`: `bigint` factor, zero, negative factor, non-integer number throws.
- [ ] `addDays` across month end, year end and 29 February 2028; `daysBetween` negative ranges; `toIsoDate` for a time just before midnight UTC.
- [ ] `createId(length)` honors a custom length and only uses `[0-9A-Za-z]`.
- [ ] Tests are deterministic: no reliance on the current date.

**Files to touch**

- `packages/utils/src/*.test.ts` (new or existing; split into `money.test.ts` and `dates.test.ts` if it reads better)
- `packages/utils/src/*.ts` (only if you find a bug)

---

## 5. Document the API error contract and request IDs (docs/api/errors.md)

**Labels:** good first issue, docs, backend

**Context**
Every API error has one shape, `{ error: { code, message, details?, requestId } }`,
and every request carries an `X-Request-Id`. Frontend and API contributors
need a precise reference so the web can show errors well and support can find
logs.

**Task**
Read `services/api/src/common/filters/all-exceptions.filter.ts`,
`common/pipes/zod-validation.pipe.ts` and
`common/middleware/request-id.middleware.ts`, then document the contract.

**Acceptance criteria**

- [ ] The envelope, field by field, with the `ApiError` zod schema from `@stellaros/types` linked.
- [ ] How `code` is chosen: an explicit domain code, else derived from the HTTP status (`NOT_FOUND`, `TOO_MANY_REQUESTS`, …), and `INTERNAL_ERROR` for unknown errors.
- [ ] A `VALIDATION_FAILED` example with its `details` array, and how unknown keys are rejected by `z.strictObject`.
- [ ] Request IDs: when an incoming `X-Request-Id` is reused (the format rule) and when one is generated, and where they appear (response header, error body, every log line).
- [ ] Real example responses, produced by running the API locally (`pnpm --filter api dev`) and calling `/nope` and `/health`.
- [ ] Linked from `docs/README.md`.

**Files to touch**

- `docs/api/errors.md` (new)
- `docs/README.md`

---

## 6. Stellar network config and USDC asset helpers in @stellaros/stellar

**Labels:** medium, stellar

**Context**
Web and API must agree on network passphrases, Horizon URLs and the USDC
issuer for testnet and mainnet (`docs/architecture/system-architecture.md`
§11). Hard-coding these in several places is how funds end up on the wrong
network.

**Task**
Add `@stellar/stellar-sdk` to `packages/stellar` (pinned in the catalog) and
export a small, typed config layer.

**Acceptance criteria**

- [ ] `getNetworkConfig(network: "testnet" | "mainnet")` returns `{ network, passphrase, horizonUrl, sorobanRpcUrl, usdc: { code, issuer } }`, using the SDK's `Networks` constants for passphrases.
- [ ] `usdcAsset(network)` returns a `stellar-sdk` `Asset` for Circle's USDC. The issuer addresses are verified against Circle's docs, with the source URL in a code comment.
- [ ] `isUsdc(assetCode, assetIssuer, network)` helper.
- [ ] Network input is validated with `StellarNetworkSchema` from `@stellaros/types`. An unknown value throws.
- [ ] Vitest tests cover both networks and the negative cases. No network calls in tests.
- [ ] `@stellar/stellar-sdk` is added to the `catalog:` in `pnpm-workspace.yaml`, and `pnpm build` still passes for web and api.

**Files to touch**

- `packages/stellar/src/network.ts` (new), `packages/stellar/src/index.ts`, `packages/stellar/src/network.test.ts`
- `packages/stellar/package.json`, `pnpm-workspace.yaml`

---

## 7. SEP-7 payment URI builder for the invoice payment page

**Labels:** medium, stellar

**Context**
Payers abroad will pay invoices by scanning a QR code or tapping "Pay with
Stellar wallet" (PRD story 3.3). Both use a
[SEP-7](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0007.md)
`web+stellar:pay` URI. The amount must be exact: our `Money` holds integer
minor units, while Stellar amounts are decimal strings with up to 7 places.

**Task**
In `packages/stellar`, implement exact conversion between `Money` and Stellar
amount strings, and a SEP-7 pay URI builder.

**Acceptance criteria**

- [ ] `toStellarAmount(money: Money): string`: e.g. `{ "amount": "24000000000", "currency": "USDC" }` → `"2400"` (or `"2400.0000000"`; document which). BigInt and string math only, no floats.
- [ ] `fromStellarAmount(amount: string, currency: string): Money`: rejects more than 7 decimals, negatives and non-numeric input with clear errors.
- [ ] `buildPayUri({ destination, amount, assetCode, assetIssuer, memo, network })` emits `destination`, `amount`, `asset_code`, `asset_issuer`, `memo` and `memo_type=MEMO_TEXT`. It adds `network_passphrase` only for testnet, and URL-encodes every value.
- [ ] Inputs are validated with zod (`StellarPublicKeySchema`, `PaymentReferenceSchema` for the memo, max 28 bytes).
- [ ] Tests cover round-trips (`fromStellarAmount(toStellarAmount(x))` equals `x`), the 7-decimal boundary, encoding of special characters, and testnet vs mainnet URIs.
- [ ] Self-contained: if issue 6 has landed, use its config; otherwise use the SDK's `Networks` directly.

**Files to touch**

- `packages/stellar/src/amount.ts`, `packages/stellar/src/sep7.ts` (new) + tests
- `packages/stellar/src/index.ts`, `packages/stellar/package.json` (adds `@stellar/stellar-sdk` if issue 6 hasn't)

---

## 8. calculateInvoiceTotals: exact line, tax and discount math

**Labels:** medium, backend, testing

**Context**
`InvoiceSchema` stores `lineTotal`, `subtotal`, `taxTotal`, `discountTotal`,
`total` and `amountDue` as `Money`, with decimal-string quantities (`"2.5"`
hours) and tax in basis points (`750` = 7.5%). The API and the web form
preview must compute these identically, without floating point.

**Task**
Add a pure `calculateInvoiceTotals` to `@stellaros/utils`.

**Acceptance criteria**

- [ ] Input: `currency`, line items (`quantity: string`, `unitPrice: Money`, `taxRateBps: number`), optional `discount: Money`, and `amountPaid: Money`. Output: each `lineTotal`, plus `subtotal`, `discountTotal`, `taxTotal`, `total` and `amountDue`, shaped to drop straight into `InvoiceSchema`.
- [ ] Rounding is half-up to minor units, applied per line (line total and line tax), and documented in the JSDoc.
- [ ] Mixed currencies throw. A discount larger than the subtotal throws. Quantities must satisfy `QuantitySchema`.
- [ ] Only BigInt or string math: a test proves `"0.1"` x `"0.2"`-style cases are exact.
- [ ] At least 12 test cases, including 3-decimal quantities, 0% and 100% tax, USDC (7 decimals) and JPY (0 decimals).
- [ ] The output passes `InvoiceSchema`'s currency refinement (add a test that builds a full invoice).

**Files to touch**

- `packages/utils/src/invoice-totals.ts` (new) + `invoice-totals.test.ts`
- `packages/utils/src/index.ts`

---

## 9. API end-to-end test harness (Nest testing module + supertest)

**Labels:** medium, backend, testing

**Context**
The API has global behavior that every future endpoint relies on: zod env
validation, the error envelope, request IDs, Helmet headers, CORS, rate limits
and `/health`. Today it is verified only by hand. We need an e2e harness that
future endpoint PRs can extend.

**Task**
Set up Vitest e2e tests for `services/api` that boot the real `AppModule`.

**Acceptance criteria**

- [ ] The app setup in `main.ts` (request-id middleware, Helmet, CORS, `trust proxy`) is extracted into a reusable `configureApp(app, config)`, so tests and `main.ts` share it, with no behavior change.
- [ ] Tests cover:
  - `GET /health` returns 200 with `status`, `version` and `uptime`;
  - an unknown route returns 404 with the `ApiError` shape, validated with `ApiErrorSchema`;
  - malformed JSON returns 400 with a `requestId`;
  - an incoming valid `X-Request-Id` is echoed back, and an invalid one is replaced;
  - CORS allows a listed origin and refuses others;
  - a Helmet header is present.
- [ ] A test-only module with a `zodDto` endpoint proves `VALIDATION_FAILED` details and that unknown keys are rejected by `z.strictObject`.
- [ ] Env is provided in the test, never read from a developer's `.env`.
- [ ] `pnpm --filter @stellaros/api test` runs in CI, which picks it up through turbo automatically.

**Files to touch**

- `services/api/src/main.ts`, `services/api/src/app.setup.ts` (new)
- `services/api/test/*.e2e.test.ts` (new), `services/api/package.json` (test script, `supertest` + `@types/supertest` via the catalog)

---

## 10. Generate OpenAPI schemas for zod DTOs in Swagger

**Labels:** medium, backend

**Context**
Our API validates requests with zod (`zodDto()` + `ZodValidationPipe`) rather
than class-validator, so Swagger at `/docs` currently cannot describe request
bodies. zod 4 has `z.toJSONSchema()`. We want accurate docs for every endpoint
without a second source of truth.

**Task**
Make `zodDto()` classes produce OpenAPI schemas automatically.

**Acceptance criteria**

- [ ] A helper (e.g. `ApiZodBody(Dto)`, or automatic registration in `zodDto`) turns `Dto.schema` into an OpenAPI schema with `z.toJSONSchema` and attaches it to the operation.
- [ ] Strict objects come out with `additionalProperties: false`. Money fields come out as `{ amount: string, currency: string }`.
- [ ] A shared `ApiError` response schema is registered once and referenced for 4xx and 5xx responses.
- [ ] A test (e.g. on `SwaggerModule.createDocument` output) proves the schema for a sample DTO.
- [ ] No class-validator or class-transformer is added. No change to runtime validation.
- [ ] Explain the approach in a short comment in `common/pipes/zod-dto.ts`.

**Files to touch**

- `services/api/src/common/pipes/zod-dto.ts`, `services/api/src/common/decorators/api-zod-body.decorator.ts` (new)
- `services/api/src/main.ts` (shared schema registration), tests

---

## 11. Firestore rules tests: list queries and full collection coverage

**Labels:** medium, testing, backend

**Context**
`infra/firestore.rules` is part of our security boundary (ADR 0006). The tests
in `infra/tests/firestore.rules.test.ts` cover document reads per role, but
not every list query or collection-group query, and nothing fails if someone
adds a collection without tests.

**Task**
Extend the rules tests. Run them with `pnpm --filter @stellaros/infra test`,
which needs Java 21.

**Acceptance criteria**

- [ ] List queries (`getDocs`) for every business subcollection, per role: owner, admin and member are allowed or denied as documented in `docs/database/firestore-schema.md`, and non-members are denied.
- [ ] Collection-group queries (e.g. `collectionGroup(db, "invoices")`) are denied for every client.
- [ ] A meta-test iterates over `COLLECTIONS` from `@stellaros/types` and fails if any collection lacks an explicit expectation in the test table.
- [ ] A user with a stale claim for a business they were removed from is covered (documents current behavior: claims are authoritative until refresh), and the test explains why.
- [ ] A user cannot create their own `users/{uid}` document or set `deletedAt`.
- [ ] No rules changes unless a test exposes a real gap. If it does, fix the rule in the same PR and call it out in the PR description.

**Files to touch**

- `infra/tests/firestore.rules.test.ts` (or split into several files)
- `infra/firestore.rules` (only if a gap is found)

---

## 12. Soroban: bootstrap the contracts workspace and an invoice escrow contract

**Labels:** hard, soroban

**Context**
ADR 0004 reserves Soroban for logic that belongs on-chain. The first use case
is escrow: a client locks USDC for a project, and it is released to the
business on approval or refunded after a deadline. `contracts/` is empty today,
so this issue also sets up the Rust workspace and CI for all future contracts.

**Task**
Create the Cargo workspace in `contracts/` and an `escrow` contract using the
Stellar Asset Contract (SAC) token interface.

**Acceptance criteria**

- [ ] `contracts/Cargo.toml` is a workspace using `soroban-sdk` 30.x, with release profile settings recommended by the Soroban docs. If issue 13 created it first, add to it.
- [ ] `contracts/escrow` stores, per escrow id: payer, payee, token, amount, deadline and an optional arbiter.
- [ ] Functions:
  - `create`, which transfers the funds into the contract and requires the payer's auth;
  - `release`, by the payer or the arbiter, which pays the payee;
  - `refund`, by anyone after the deadline, which pays the payer back;
  - `get`.
- [ ] State transitions are enforced: no double release or refund, and no release after a refund. Errors use `#[contracterror]`. Events are emitted for each transition.
- [ ] Unit tests use `Env::default()` and `register_stellar_asset_contract_v2`, and cover every success and failure path, auth requirements, and the deadline (via `env.ledger()`).
- [ ] `stellar contract build` and `cargo test` pass. A new CI job (`.github/workflows/contracts.yml`) runs both when `contracts/**` changes.
- [ ] `contracts/README.md` explains how to build, test and deploy to testnet.

**Files to touch**

- `contracts/Cargo.toml`, `contracts/escrow/**` (new)
- `.github/workflows/contracts.yml` (new), `contracts/README.md`

---

## 13. Soroban: payment split contract for team payouts

**Labels:** hard, soroban

**Context**
Agencies like the PRD's persona Adaeze pay several freelancers from one client
payment. A split contract that distributes an incoming USDC amount by fixed
shares makes payouts transparent and auditable on-chain.

**Task**
Add a `payment_split` contract to the `contracts/` Cargo workspace. If issue 12
hasn't landed yet, create the workspace yourself, following the same
conventions.

**Acceptance criteria**

- [ ] `init(admin, token, recipients: Vec<(Address, u32)>)`: shares in basis points must sum to exactly 10,000, with no duplicate recipients and at most 20 recipients.
- [ ] `distribute(from, amount)` transfers `amount` from `from` (requires auth) split by shares. Rounding dust goes to the first recipient, so the total paid always equals `amount`.
- [ ] `update_recipients` requires admin auth. `get_recipients` is a read-only view.
- [ ] Errors use `#[contracterror]`, and each distribution emits an event.
- [ ] Unit tests cover the share-sum validation, dust handling with amounts that don't divide evenly, auth failures, and a 20-recipient distribution.
- [ ] `stellar contract build` and `cargo test` pass, and the crate is included in the contracts CI job (create the job if issue 12 hasn't).

**Files to touch**

- `contracts/payment_split/**` (new), `contracts/Cargo.toml`
- `.github/workflows/contracts.yml` (if it doesn't exist yet)

---

## 14. Payment matching engine: Horizon payment → invoice decision

**Labels:** hard, stellar, backend

**Context**
When a USDC payment lands, we must decide, exactly and idempotently, which
invoice it pays and what changes (`docs/architecture/system-architecture.md`
§6). This logic decides whether customers' money is credited correctly, so it
must be a pure, exhaustively tested function, separate from Firestore and
networking.

**Task**
Implement `decidePayment` in `@stellaros/stellar`. It parses Horizon payment
records and returns a decision. The caller does the database write.

**Acceptance criteria**

- [ ] A zod schema for Horizon payment operation records (`payment` and `path_payment_strict_receive`, with `join=transactions` so `transaction.memo` is present), with fields `id`, `paging_token`, `to`, `from`, `asset_type`, `asset_code`, `asset_issuer`, `amount`, `transaction_hash`, `transaction_successful` and `created_at`. Unknown operation types are ignored, not thrown.
- [ ] `decidePayment(record, { walletAddress, usdc: { code, issuer }, invoice: { id, currency, total, amountPaid, status } | null })` returns one of:
  - `ignore`, with a reason: not our account, wrong asset or issuer, failed transaction, or zero amount;
  - `unmatched`, when there is no or an unknown memo;
  - `apply`, with `{ paymentId: record.id, amount: Money, newAmountPaid, newStatus: "partially_paid" | "paid", overpaid: Money | null }`.
- [ ] Amounts convert exactly from Horizon's 7-decimal strings to `Money`, with no floats. Payments to `void` or already `paid` invoices are `unmatched` and flagged for review.
- [ ] Idempotency is documented: `paymentId` is the Horizon operation id, so callers can use it as the Firestore document id.
- [ ] At least 20 table-driven tests using real-shaped Horizon JSON fixtures, including fake-USDC spam from a different issuer, a partial then a final payment, overpayment, and a memo with different casing or whitespace (decide and document whether to normalize).
- [ ] No I/O in the function or its tests.

**Files to touch**

- `packages/stellar/src/payments/horizon-schemas.ts`, `packages/stellar/src/payments/decide-payment.ts` (new) + tests and fixtures
- `packages/stellar/src/index.ts`, `packages/stellar/package.json` (adds `@stellar/stellar-sdk` if not present)

---

## 15. Resumable Horizon payment stream with cursor and backoff

**Labels:** hard, stellar, backend

**Context**
The `payments-watcher` service (system architecture §6) keeps a Horizon SSE
stream open per business account with open invoices. Streams drop on deploys,
network blips and provider limits. Missing a payment is unacceptable, and so
is processing one twice. The streaming client must resume from a cursor and
reconnect safely.

**Task**
Build `watchAccountPayments` in `@stellaros/stellar`, a small, well-tested
wrapper around the SDK's streaming API.

**Acceptance criteria**

- [ ] `watchAccountPayments({ server, account, cursor, onPayment, onCursor, onError, signal })` streams `/accounts/{account}/payments?join=transactions` from `cursor` (or `"now"` when none is given).
- [ ] `onPayment` is awaited before `onCursor(paging_token)` is called, so a cursor is never persisted for an unprocessed payment.
- [ ] It reconnects with exponential backoff and jitter (capped, configurable) and resumes from the last confirmed cursor. Backoff resets after a healthy period.
- [ ] An `AbortSignal` stops it cleanly, with no reconnection after abort and no leaked timers.
- [ ] Errors in `onPayment` are surfaced through `onError` and do not advance the cursor.
- [ ] Tests use a fake Horizon (a local SSE server or an injected EventSource stand-in). They cover:
  - ordering;
  - a disconnect in the middle of a stream followed by a resume from the right cursor;
  - backoff timing, with fake timers;
  - abort;
  - a handler that throws.
- [ ] A README section in `packages/stellar` shows how the watcher service will use it.

**Files to touch**

- `packages/stellar/src/streaming/watch-account-payments.ts` (new) + tests
- `packages/stellar/src/index.ts`, `packages/stellar/package.json`
