# 0003. Use Firestore, with every document scoped by `businessId`

- **Status:** Accepted (not yet implemented). Client reads amended by
  [ADR 0006](0006-web-reads-firestore-directly.md).
- **Date:** 2026-12-06

## Context

StellarOS is multi-tenant: thousands of small businesses, each with its own
customers, invoices, payments, inventory and ledger. A business must never see
another business's data. We want a managed database with no servers to run,
that scales to zero, integrates with Firebase Auth, and has a local emulator.
Most queries are per business and per document; cross-tenant analytics are
not a product requirement.

## Decision

Use **Cloud Firestore** (Native mode) as the system of record, with a strict
tenancy model:

- Tenant data lives under **`businesses/{businessId}/…`** subcollections
  (e.g. `businesses/{businessId}/invoices/{invoiceId}`).
- **Every document also carries a `businessId` field**, so collection-group
  queries and exports stay attributable.
- `businessId` comes **only from the authenticated session**: a verified
  Firebase ID token plus a membership check. Never from client input alone.
- Every query filters by `businessId`. **Firestore security rules enforce the
  same boundary**, as defense in depth.
- The API talks to Firestore through `firebase-admin`; the browser does not
  read business data directly.
- Reads are validated with zod. Money is stored as `Money` (integer
  minor-unit strings). Ids are Firestore-safe (`BusinessIdSchema`,
  `createId()`).

## Consequences

- Isolation is enforced twice: in API code and in security rules. A query that
  can return another tenant's data is a critical bug.
- Serverless, scales to zero, and local development uses the emulator.
- Cost: no joins and limited aggregation. Reporting and bookkeeping summaries
  must be denormalized or computed (e.g. running ledger totals), and may later
  be exported to BigQuery.
- Cost: composite indexes must be declared (in `infra/`) for every
  multi-field query.
- Cost: transactions are limited (500 writes, document contention), so ledger
  writes must be designed carefully.

## Alternatives considered

- **Cloud SQL (Postgres)** with row-level security: relational integrity and
  SQL reporting would be valuable for bookkeeping, but it means managing
  instances, connections and migrations, and it does not scale to zero. We can
  revisit this for the ledger if Firestore's limits bite.
- **One database or project per tenant:** the strongest isolation, but
  operationally heavy at thousands of tenants.
- **Flat collections with only a `businessId` field:** simpler paths, but
  easier to forget a filter, and security rules are harder to write.
