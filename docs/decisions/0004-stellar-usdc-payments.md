# 0004. Use USDC on the Stellar network for payments

- **Status:** Accepted (not yet implemented)
- **Date:** 2026-12-06

## Context

Small businesses lose money and time on payments: card fees of 2–3%,
multi-day settlement, and expensive or impossible cross-border transfers.
StellarOS wants invoices that can be paid instantly and cheaply in a stable,
dollar-denominated currency, with programmable logic (escrow, payment
splits, recurring payments) available later.

## Decision

Accept and send payments in **USDC on Stellar**:

- **Asset:** USDC issued by Circle on Stellar. Amounts use Stellar's 7 decimal
  places, stored as `Money` in minor units (`"10000000"` = 1 USDC).
  Formatting and arithmetic go through `@stellaros/utils`.
- **SDK:** `@stellar/stellar-sdk`, wrapped in `packages/stellar` so web and api
  share network config, asset definitions and helpers.
- **Smart contracts:** Soroban, written in Rust, in `contracts/`, for logic
  that belongs on-chain (escrow, splits). Simple payments use plain Stellar
  payment operations.
- **Networks:** `testnet` in development and staging, `mainnet` only in
  production, selected by env (`NEXT_PUBLIC_STELLAR_NETWORK`).
- Horizon and Soroban RPC responses that drive business logic are validated
  with zod.

## Consequences

- Settlement in about 5 seconds, with fees of a fraction of a cent.
- USDC removes volatility for the merchant; fiat on- and off-ramps exist
  through Stellar anchors.
- Soroban gives us programmable payments without leaving the network.
- Cost: businesses need Stellar accounts with a USDC trustline and a minimum
  XLM reserve. Onboarding must handle that.
- Cost: we hold signing keys, a serious custody responsibility. See
  [ADR 0005](0005-stellar-key-custody.md).
- Cost: crypto payments carry regulatory and compliance obligations (KYC/AML,
  money transmission) that vary by country and must be reviewed before
  mainnet launch.

## Alternatives considered

- **Card and bank processors only (e.g. Stripe):** familiar to customers, but
  2–3% fees and slow cross-border settlement. They can still be added
  alongside USDC later.
- **USDC on Ethereum L2s or Solana:** viable, but Stellar is purpose-built
  for payments and anchors, has predictable fees, and Soroban fits our needs.
- **Native XLM:** volatile, so it is unsuitable for invoicing. It is only
  needed for account reserves and fees.
