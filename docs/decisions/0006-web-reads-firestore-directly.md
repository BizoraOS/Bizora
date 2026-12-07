# 0006. Let the web read tenant data directly from Firestore under security rules

- **Status:** Accepted (not yet implemented). Supersedes the "browser does not
  read business data directly" part of [ADR 0003](0003-firestore-multi-tenancy.md).
- **Date:** 2026-12-07

## Context

ADR 0003 routed every Firestore access through the API. That makes the API a
bottleneck for simple, frequent reads (lists of invoices and customers,
dashboard numbers) and means building our own real-time updates, even though
Firestore offers live listeners and per-document security rules out of the box.
The PRD needs live status changes, e.g. an invoice flipping to Paid within
seconds.

## Decision

- **Reads:** the web reads data the signed-in user is allowed to see directly
  from Firestore, using live listeners. Firestore **security rules** enforce
  access using the user's **custom claims** (`biz: { [businessId]: "o" | "a" | "m" }`).
- **Writes:** clients cannot write tenant data. Rules deny all client writes
  except the user's own `users/{uid}.preferences`. Every create, update or
  delete with business rules goes through the API (Admin SDK).
- **Always API-only:** Stellar actions, AI calls, KMS, Cloud Storage writes,
  team and role changes, and the unauthenticated payment page.
- **Never client-readable:** `custody/`, `paymentRefs/`, `counters/`.
  Payments, balance and wallet data are readable by owners and admins only.

Details are in [system architecture §2–3](../architecture/system-architecture.md#2-where-each-responsibility-lives).

## Consequences

- Real-time UI with no polling and no custom push infrastructure. Less API
  traffic and latency for reads.
- **Security rules become part of the security boundary.** They must be
  versioned in `infra/`, unit-tested against the emulator in CI, and reviewed
  like code.
- Data shapes stored in Firestore are now a client contract. Clients must
  validate documents they read with zod (`packages/types`), and schema changes
  need care for old clients.
- Roles in claims can lag membership changes until the token refreshes. The API
  pushes a refresh (`claimsVersion`) and always re-checks `members/{uid}` for
  sensitive actions.
- Firebase App Check is needed to limit scripted abuse of direct reads.

## Alternatives considered

- **Everything through the API (ADR 0003 as written):** one enforcement point,
  but slower UIs, more API load, and our own real-time layer to build.
- **Allow client writes under rules:** less API code, but business rules
  (totals, numbering, status transitions, audit) would be duplicated in rules
  and could be bypassed by crafted writes. Rejected.
