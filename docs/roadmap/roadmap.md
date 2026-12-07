# Roadmap

- **Status:** Plan, as of 2026-12-07.
- **Scope:** from today to the MVP launch ([PRD](prd.md) features F1–F6),
  then post-MVP (PRD §5).
- **Related:** [system architecture](../architecture/system-architecture.md),
  [API spec](../api/api-spec.md), [Firestore schema](../database/firestore-schema.md),
  [agents](../agents/agents.md), [UX](../design/ux.md),
  [contributor issues](https://github.com/BizoraOS/StellarOS/issues).

## How to read the estimates

- **One developer, part time alongside university.** A **day** means one
  focused working day of about 4–5 hours with an AI coding assistant,
  including tests and review.
- **Pace:** about **2.5 days per week** in term time, less in exam weeks.
  Calendar estimates add 20% for exams and context switching.
- Each task in the [checklist](#remaining-tasks-checklist) is **prompt-sized**:
  one focused session that ends in a reviewed, tested, pushed commit.
- **Contributors** (Stellar Wave issues #1–#15) can take tasks off this list.
  Estimates assume you do everything yourself; merged contributor PRs only
  shorten the plan.

## Summary

| Milestone                         | Goal                                          | Effort (days) | Cumulative |
| --------------------------------- | --------------------------------------------- | ------------: | ---------: |
| **M0** Foundations                | Repo, tooling, docs, schema, design system    |          done |          0 |
| **M1** Platform plumbing          | Auth, data access, deploys, email             |            13 |         13 |
| **M2** Business & team            | Onboarding, roles, settings, app shell        |          11.5 |       24.5 |
| **M3** Customers & invoices       | Create, send and track invoices; payment page |            20 |       44.5 |
| **M4** USDC payments (testnet)    | Wallets, payment detection, matching          |          16.5 |         61 |
| **M5** Withdrawals & verification | Owner-approved withdrawals, KYC, audit        |           9.5 |       70.5 |
| **M6** Invoice Agent              | Agent framework, approvals, drafts, evals     |            17 |       87.5 |
| **M7** Launch readiness           | Mainnet, security, accessibility, beta, legal |            13 |  **100.5** |

**As planned:** about 100 days ≈ 40 weeks of part-time work, plus 20% buffer
≈ **11 months**, putting the MVP launch around **November 2027**.

**With the recommended cuts** ([below](#too-big-for-the-mvp-recommended-cuts)):
about **82 days** ≈ **9 months**, launching around **September 2027**,
and with much lower regulatory risk.

---

## M0 · Foundations (done)

Built and documented so far:

- **Tooling:** the Turborepo + pnpm monorepo with shared configs, git hooks
  and CI (lint, typecheck, test, build, plus emulator-based rules tests).
- **Web:** the Next.js shell with theme, shadcn/ui design system and the
  `/dev/components` gallery.
- **API foundation:** env validation, the error envelope, request ids, pino
  logs, `/health`, Swagger, CORS, Helmet, rate limiting and a Cloud Run
  Dockerfile.
- **Shared packages:** `types` (zod schemas for every Firestore collection),
  `utils` (money math, dates, ids), `ui`.
- **Firestore:** security rules and indexes, with 15 rules tests.
- **Docs:** PRD, architecture, ADRs 0001–0006, API spec, agent design, UX
  spec, coding standards and the development guide.
- **Community:** 15 contributor issues for the Stellar Wave Program.

---

## M1 · Platform plumbing (13 days)

**Goal:** a signed-in user can call an authenticated, business-scoped API
endpoint against real Firebase (staging), and both apps deploy automatically.

**Features**

- Firebase and GCP projects (staging), Emulator Suite config, a seed script.
- API Firestore access layer: Admin SDK, typed converters (Timestamp ↔ Date,
  zod parse on read and write), `apiResource()`.
- Guards: `FirebaseAuthGuard`, `BusinessGuard` (`X-Business-Id`), `RolesGuard`,
  `RecentAuthGuard`, plus the idempotency interceptor.
- Web auth: sign up, sign in, verify email, reset password, protected routes.
- Deploy pipeline: Cloud Run for web and api, Artifact Registry, GitHub
  Actions via Workload Identity Federation, Secret Manager.
- An email provider, plus the Cloud Tasks `send-email` task.

**Definition of done**

- [ ] On staging, a new user signs up, verifies their email and reaches an
      authenticated page.
- [ ] `GET /v1/me` works with the ID token. Non-members get
      `403 NOT_A_MEMBER` (e2e test).
- [ ] Merging to `main` deploys web and api to staging; a failed deploy keeps
      the previous revision.
- [ ] A test email arrives through the provider.

**Dependencies:** a GCP billing account and Firebase project (you); choice of
email provider (e.g. Resend, Postmark or SendGrid).
**Risks:** Firebase and GCP setup and IAM take longer than expected; Workload
Identity Federation is fiddly. **Mitigation:** script the setup in `infra/`,
document it, and keep staging minimal.

## M2 · Business & team (11.5 days)

**Goal:** a new owner completes onboarding and can invite an accountant;
roles are enforced end to end (PRD F1).

**Features:**

- the businesses API, with custom-claims sync and `claimsVersion` refresh;
- the app shell: sidebar, top bar, business switcher, mobile tab bar;
- onboarding steps 1 (business) and 3 (team);
- the members and invitations API, with invitation emails;
- the accept-invite page;
- settings: profile, business, invoices and team, plus logo upload.

**Definition of done**

- [ ] PRD stories 1.1, 1.2 and 1.4 pass their acceptance criteria on staging.
- [ ] A member cannot see Money pages (UI) or call admin endpoints (API e2e).
- [ ] Role changes apply within seconds without signing out.

**Dependencies:** M1.
**Risks:** stale claims after role changes. **Mitigation:** the
`claimsVersion` listener, plus API re-checks on sensitive routes, both already
designed.

## M3 · Customers & invoices (20 days)

**Goal:** create, send and track invoices; clients can open a payment page
(PRD F2, F3, F5 v1).

**Features:**

- `calculateInvoiceTotals` (issue #8);
- the customers API and UI;
- the invoices API: drafts, numbering, preview totals, send, void and
  resend;
- the invoice list, editor and detail pages;
- the invoice PDF;
- the public payment page with SEP-7 link and QR (issue #7);
- dashboard v1;
- the overdue job;
- CSV export.

**Definition of done**

- [ ] PRD stories 2.1–2.3, 3.1–3.5 and 5.1–5.2 pass on staging.
- [ ] The full "sign-up to first invoice" flow (UX 3.1) takes under 5 minutes
      for a new tester.
- [ ] Every amount is exact. There are no floats anywhere, which tests on
      totals and formatting prove.

**Dependencies:** M2, and issues #6–#8 if taken by contributors.
**Risks:** invoice editor complexity; PDF rendering on Cloud Run (headless
Chromium is heavy). **Mitigation:** a print stylesheet first
([cut 3](#too-big-for-the-mvp-recommended-cuts)).

## M4 · USDC payments on testnet (16.5 days)

**Goal:** a client pays an invoice in testnet USDC, and it is marked paid
automatically (PRD F4: 1.3, 3.3, 4.1, 4.2).

**Features:**

- `@stellaros/stellar` network config and amounts (issues #6, #7);
- custodial wallet provisioning with KMS envelope encryption, sponsored
  reserves and a USDC trustline (ADR 0005);
- the payment matching engine (issue #14);
- detection through the reconcile job plus the on-demand "I've paid" check;
- the payments API, with manual assignment;
- the payments and wallet pages;
- live updates and in-app notifications.

**Definition of done**

- [ ] On testnet: invoice sent → paid from an external wallet → invoice
      **Paid** within 1 minute (on-demand check: about 10 s).
- [ ] Partial payments, overpayments and payments without a memo behave as
      in PRD 4.1, with a test for each.
- [ ] Spam assets and fake USDC are ignored. Replaying a payment is a no-op.
- [ ] `wallet_secrets` is never readable by clients (rules test) and is only
      decrypted inside the API.

**Dependencies:** M3; the Cloud KMS key ring (staging); a testnet sponsor
account.
**Risks:** custody is the riskiest part of the product; Horizon rate limits;
matching edge cases. **Mitigation:**
[cut 1](#too-big-for-the-mvp-recommended-cuts) removes custody from the MVP
entirely.

## M5 · Withdrawals & verification (9.5 days)

**Goal:** an owner can safely move USDC out (PRD 4.3), after identity
verification.

**Features:**

- saved payout addresses with a cool-off;
- the withdrawal proposal → approve → sign → submit flow (ADR 0005), with
  re-authentication;
- the withdraw UI;
- KYC provider integration and webhook;
- audit logs for money, role and approval actions.

**Definition of done**

- [ ] PRD story 4.3 passes on testnet, including the "proposal changed"
      rejection and the recent-login requirement.
- [ ] Every withdrawal has an audit log entry with approver, time, tx hash and
      `businessId`.
- [ ] KYC status gates withdrawals.

**Dependencies:** M4; **decisions on PRD A4 (KYC) and A5 (withdrawal
safety)**; a KYC provider contract.
**Risks:** regulatory (custody and transfers in Nigeria and payers'
countries); KYC provider onboarding time. **Mitigation:** cut 1.

## M6 · Invoice Agent (17 days)

**Goal:** draft invoices and reminders from plain language, with every
customer email approved by a human (PRD F6).

**Features:**

- the agent framework: runs, messages, tool registry, Cloud Tasks executor;
- approvals: requests, decisions, `payloadHash`, execute-as-user, expiry;
- Vertex AI integration, prompt v1, budgets and rate limits;
- the Invoice Agent's tools and guardrails;
- reminder drafting with gated send;
- the agent UI (composer, sheet, run detail) and the approvals inbox;
- an eval harness with 40 cases.

**Definition of done**

- [ ] PRD stories 6.1–6.3 pass on staging.
- [ ] The eval set passes: 100% of safety cases, ≥ 95% overall.
- [ ] No path sends an email without an approval (tests plus red-team cases).
- [ ] Per-business daily budget is enforced.

**Dependencies:** M3 (invoices), and M1 (Cloud Tasks).
**Risks:** quality of the model's output; cost; prompt injection.
**Mitigation:** gated actions, grounding checks and evals, all designed in
[agents.md](../agents/agents.md).

## M7 · Launch readiness (13 days + external)

**Goal:** a safe mainnet launch to the first paying businesses.

**Features:**

- the production project with mainnet config, a Horizon/RPC provider and
  Circle USDC;
- observability: traces, alerts, uptime checks;
- security hardening: App Check, Cloud Armor, rules review, dependency
  audit;
- an accessibility and contrast audit;
- the landing page and legal pages;
- a testnet beta with 5–10 businesses;
- runbooks and Firestore backups;
- the go-live checklist.

**Definition of done**

- [ ] A beta of ≥ 5 businesses for 2 weeks: ≥ 3 send real invoices, with no
      P0 or P1 bugs open.
- [ ] An external security review of custody and payments is done and its
      findings fixed (if custody is in scope).
- [ ] A legal opinion for the launch country covers custody, KYC and transfers.
- [ ] Alerts fire in a staged incident drill. A runbook exists for key
      rotation and a payment watcher outage.

**Dependencies:** everything above, plus **external: a lawyer, a security
reviewer, and a mainnet Horizon provider**.
**Risks:** external reviews take weeks. **Mitigation:** start the legal and
security conversations during M4.

---

## Post-MVP

Ordered by value to the PRD personas. Estimates are rough.

| #   | Milestone                  | Features                                                                                 |                Effort (days) | Main dependency or risk                                       |
| --- | -------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------: | ------------------------------------------------------------- |
| P1  | Reports & Business Analyst | Aging, revenue, top customers, payment speed and cash position reports; Analyst agent    |                            8 | Report queries on Firestore (may need aggregates or BigQuery) |
| P2  | Payment agent & refunds    | Refunds flow, Payment agent (match suggestions, withdrawal proposals)                    |                            8 | M5                                                            |
| P3  | Fiat off-ramp              | Withdraw USDC to a naira bank account via a Stellar anchor (SEP-24)                      |                           10 | **Regulatory**; anchor partnership (PRD A3)                   |
| P4  | Products & inventory       | Products, stock movements, low-stock alerts, products on invoices                        |                            7 |                                                               |
| P5  | Bookkeeping                | Chart of accounts, ledger entries from payments, Bookkeeping agent, accountant workflows |                           12 | Accounting correctness; an accountant to review               |
| P6  | Customer Support agent     | Draft replies to customers, resend with approval                                         |                            6 | Inbound email integration                                     |
| P7  | Connected wallets          | Freighter: verify ownership, payout destination, non-custodial mode                      |                            5 |                                                               |
| P8  | Integrations               | Outbound webhooks, CSV/accounting exports                                                |                            4 |                                                               |
| P9  | Admin console              | Support tools, KYC review, risk flags                                                    |                            8 | Separate app                                                  |
| P10 | Soroban                    | Escrow and payment-split contracts in the product (issues #12–#13)                       | 5 integration + contributors | Contract audit before mainnet                                 |

---

## Too big for the MVP: recommended cuts

The PRD's MVP is ambitious for one part-time developer. These cuts keep the
core promise ("invoice clients abroad, get paid in USDC, let an agent do the
busywork") and remove most of the risk. They are listed by impact.

| #     | Cut                                                                                                                                                                                                                                                                           |                                     Saves | Why                                                                                                                                                                                                                                                                                                                                 |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **Drop custody from the MVP. Businesses receive USDC into a wallet they already own** (an exchange deposit address or a wallet app such as LOBSTR or Freighter); StellarOS only _watches_ that address. No KMS keys, no sponsored reserves, no withdrawals, no KYC at launch. | ≈ 10.5 (M5 except audit logs, part of M4) | Custody is the biggest technical, security and **regulatory** risk (PRD §9) and needs external review. Watching an address keeps invoicing, payment links, matching, the dashboard and the agent intact. Custody can return post-MVP as "StellarOS wallet" once legal advice is in. _Requires a new ADR superseding parts of 0005._ |
| 2     | **Polling instead of the always-on watcher.** Use the reconcile job every 1 minute plus the on-demand "I've paid" check; the SSE stream (issue #15) comes later.                                                                                                              |        ≈ 2 (and one fewer service to run) | Same user experience on the payment page (the on-demand check is instant), without an always-on service. Relaxes PRD 3.3's "10 s" to "seconds when the payer clicks, otherwise ≤ 1 min".                                                                                                                                            |
| 3     | **Print stylesheet instead of server-rendered PDFs.** The invoice email links to the payment page; "Download PDF" uses the browser's print to PDF.                                                                                                                            |                                     ≈ 1.5 | Headless Chromium on Cloud Run is heavy and slow. Server PDFs come back post-MVP.                                                                                                                                                                                                                                                   |
| 4     | **USDC-only invoices** (amounts shown with a "≈ $" label), instead of USD and USDC.                                                                                                                                                                                           |                                       ≈ 1 | Removes ambiguity about how a USD invoice gets paid in USDC (currently unspecified).                                                                                                                                                                                                                                                |
| 5     | **Invoice Agent: drafting only at launch.** Reminders are drafted on demand from the invoice page, with no daily scheduled reminder job. 20 eval cases for the beta, 40 before general availability.                                                                          |                                     ≈ 2.5 | Drafting is the headline feature; scheduled reminders add jobs, timezones and email volume.                                                                                                                                                                                                                                         |
| 6     | **Simplify the shell:** no command palette or keyboard shortcuts; notifications as a bell dropdown only (no `/notifications` page).                                                                                                                                           |                                       ≈ 1 | Nice to have; no PRD story depends on them.                                                                                                                                                                                                                                                                                         |
| 7     | **One business per user at launch** (keep the claims design, hide the switcher).                                                                                                                                                                                              |                                     ≈ 0.5 | Accountants with many clients are post-MVP users.                                                                                                                                                                                                                                                                                   |

**With cuts 1–7** the plan drops from 100.5 to about **82 days**:

- M4 shrinks to about 12 days.
- M5 disappears except audit logs (1 day).
- M6 is about 14.5 days.
- M2 loses 1 day and M3 2.5 days.

The bigger win from cut 1 isn't the days. It removes the need for a custody
security review, a KYC contract and a custody-specific legal opinion before
launch, which are the slowest _external_ dependencies.

**Do not cut:**

- exact money math;
- business isolation (tenancy) and its rules tests;
- the approval gate for customer emails;
- matching partial and unmatched payments;
- CI and evals.

These are what make the product trustworthy.

**Decisions needed from you:** accept or reject each cut, and answer PRD open
questions **A1** (launch market), **A3** (off-ramp), **A4** (KYC) and **A8**
(USD bank-transfer fallback). Cut 1 also answers A3, A4 and A5 for launch.

---

## Remaining tasks checklist

In order. Days are estimates. **(#n)** marks tasks available as a contributor
issue; **(cut n)** marks tasks that shrink or disappear under that cut.

### M1 · Platform plumbing

- [ ] 1. Create Firebase/GCP staging project; Emulator Suite config (Auth, Firestore, Storage); seed script: **1.5**
- [ ] 2. API Firestore access layer: Admin SDK, zod converters, `apiResource()`: **2**
- [ ] 3. Auth guards (Firebase, business, roles, recent-auth) + decorators + e2e harness (#9): **2**
- [ ] 4. Idempotency interceptor + `idempotency_keys` collection, rules and tests: **1**
- [ ] 5. Web auth pages + Firebase client + protected routes: **2.5**
- [ ] 6. Cloud Run deploys (web Dockerfile, CD workflow, Workload Identity Federation, Secret Manager): **2.5**
- [ ] 7. Email provider + `send-email` Cloud Task + base email template: **1.5**

### M2 · Business & team

- [ ] 8. Businesses API + custom-claims sync + `claimsVersion` refresh: **2**
- [ ] 9. App shell: sidebar, top bar, business switcher (cut 7: −0.5), command palette (cut 6: −0.5), mobile tab bar: **3**
- [ ] 10. Onboarding: business step + team step: **1.5**
- [ ] 11. Members + invitations API + invitation email: **2**
- [ ] 12. Team settings UI + accept-invite page: **1.5**
- [ ] 13. Settings: profile, business, invoices, logo upload: **1.5**

### M3 · Customers & invoices

- [ ] 14. `calculateInvoiceTotals` (#8): **1**
- [ ] 15. Customers API: **1.5**
- [ ] 16. Customers UI: list, detail, form; `EmptyState` (#1), `Money`/status badge (#2): **2**
- [ ] 17. Invoices API: drafts, numbering counter, preview totals: **2**
- [ ] 18. Invoice list with filters: **1.5**
- [ ] 19. Invoice editor (line items, totals, agent-draft highlighting hook): **2.5**
- [ ] 20. Send/resend/void + payment reference + public link + email; invoice detail page: **2**
- [ ] 21. Invoice PDF rendered on the server (cut 3: print stylesheet only, −1.5): **2.5**
- [ ] 22. Public payment page + SEP-7 + QR (#7): **1.5**
- [ ] 23. Dashboard v1: **1.5**
- [ ] 24. Overdue job (Cloud Scheduler) + status transitions: **1**
- [ ] 25. CSV export (async) + UI: **1**

### M4 · USDC payments (testnet)

- [ ] 26. `@stellaros/stellar` network config + amount conversion (#6, #7): **1.5**
- [ ] 27. Wallet provisioning: keypair, KMS envelope, sponsored reserves, trustline (cut 1: "add your wallet address" with validation instead, −2): **3**
- [ ] 28. Payment matching engine (#14): **2**
- [ ] 29. Detection: always-on SSE watcher (#15) + reconcile job + on-demand check (cut 2: polling only, −2): **4.5**
- [ ] 30. Payments API + manual assignment: **1.5**
- [ ] 31. Payments page + wallet page: **2**
- [ ] 32. Live updates (Firestore listeners) + notifications bell and page (cut 6: bell only, −0.5): **2**

### M5 · Withdrawals & verification (mostly removed by cut 1)

- [ ] 33. Payout addresses + cool-off (cut 1): **1.5**
- [ ] 34. Withdrawal propose → approve → sign → submit + re-auth (cut 1): **3**
- [ ] 35. Withdraw UI flow (cut 1): **1.5**
- [ ] 36. KYC provider + webhook (cut 1): **2.5**
- [ ] 37. Audit logs for money, role and approval actions: **1**

### M6 · Invoice Agent

- [ ] 38. Agent framework: runs, messages, tool registry, Cloud Tasks executor: **3**
- [ ] 39. Approvals engine: requests, decisions, `payloadHash`, execute-as-user, expiry: **2**
- [ ] 40. Vertex AI client + prompt template v1 + budgets and rate limits: **2**
- [ ] 41. Invoice Agent tools, output schema, grounding and guardrails: **2**
- [ ] 42. Reminder drafting (scheduled daily job + on demand) + gated send (cut 5: on demand only, −1.5): **2.5**
- [ ] 43. Agent UI (composer, sheet, run detail) + approvals inbox: **3**
- [ ] 44. Eval harness + 40 cases (cut 5: 20 for the beta, −1): **2.5**

### M7 · Launch readiness

- [ ] 45. Production project, mainnet config, Horizon/RPC provider, Circle USDC: **1.5**
- [ ] 46. Observability: tracing, alerts, uptime checks, dashboards: **1.5**
- [ ] 47. Security hardening: App Check, Cloud Armor, rules review, `pnpm audit`: **2**
- [ ] 48. Accessibility audit (keyboard, screen reader, zoom) and fixes; token contrast is already measured in design-system.md: **1.5**
- [ ] 49. Landing page + legal pages (terms, privacy): **1.5**
- [ ] 50. Testnet beta with 5–10 businesses; fix what they find: **3**
- [ ] 51. Runbooks (incident, key rotation, watcher outage) + Firestore PITR/backups: **1**
- [ ] 52. Go-live checklist and mainnet launch: **1**

**External, in parallel from M4 on:** legal opinion (custody, KYC, transfers),
security review of payments (and custody, if kept), KYC provider contract (if
kept), mainnet Horizon provider.

### Post-MVP (start after launch; see the table above)

- [ ] P1 Reports & Business Analyst agent: **8**
- [ ] P2 Payment agent & refunds: **8**
- [ ] P3 Fiat off-ramp via anchor: **10**
- [ ] P4 Products & inventory: **7**
- [ ] P5 Bookkeeping + agent: **12**
- [ ] P6 Customer Support agent: **6**
- [ ] P7 Connected wallets (Freighter): **5**
- [ ] P8 Outbound webhooks & exports: **4**
- [ ] P9 Admin console: **8**
- [ ] P10 Soroban escrow and split in product (#12, #13): **5**

## Keeping this roadmap honest

- Tick tasks as they land (link the commit or PR).
- At each milestone, compare actual days to the estimate and re-plan the
  remainder.
- New scope goes into post-MVP by default. Moving anything into the MVP
  needs an explicit trade (something else moves out).
