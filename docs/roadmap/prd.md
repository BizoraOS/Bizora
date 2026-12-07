# StellarOS: Product Requirements Document (MVP)

- **Status:** Draft v0.1, for review
- **Date:** 2026-12-07
- **Related:** [Architecture overview](../architecture/overview.md), ADRs [0003](../decisions/0003-firestore-multi-tenancy.md), [0004](../decisions/0004-stellar-usdc-payments.md), [0005](../decisions/0005-stellar-key-custody.md)

Items marked **[Assumption]** are open questions; see the end of this document.

## 1. Problem

Small businesses in Nigeria and other emerging markets increasingly sell
services abroad: design and software agencies, freelancers, consultants,
content studios. Getting paid is the hardest part of their operations.

- **Slow, expensive cross-border payments.** International wires take days
  and lose value to intermediary fees and FX spreads. Payment platforms charge
  percentage fees and often hold funds or restrict accounts in these markets.
- **Currency risk.** Local currencies can lose value quickly. Owners want to
  hold earnings in dollars, but dollar accounts are hard to open and access.
- **Admin by spreadsheet.** Invoices are made in Word, Canva or generic tools.
  Payment status is tracked manually, and reconciling "which invoice did this
  transfer pay?" eats hours every month.
- **Chasing payments.** Late payment is normal, and following up is awkward,
  time-consuming and often forgotten.
- **Tools aren't built for them.** Global invoicing software assumes card and
  bank rails that work poorly here.

**Opportunity:** USDC on Stellar settles in seconds for a fraction of a cent,
holds its dollar value, and can be received with nothing more than an
internet connection. StellarOS pairs this with simple invoicing and an AI
agent for the busywork: a business OS that starts with getting paid.

## 2. Target users

**Primary market:** small service businesses (1–20 people) in Nigeria that
invoice clients in the US, UK and EU. Later: Ghana, Kenya, South Africa,
Egypt and other emerging markets with the same pain. **[Assumption A1]**

### Personas

**Adaeze, the Owner (role: `owner`).** Runs a 6-person brand-design agency in Lagos. 80% of
revenue comes from UK and US clients. Loses about a week a month to invoicing,
chasing and reconciling. She wants to be paid fast, in dollars, and to see
cash flow at a glance. She approves anything involving money. Comfortable
with fintech apps, new to crypto.

**Tunde, the Accountant / Bookkeeper (role: `admin`).** A freelance accountant serving eight
SMEs. He needs clean, exportable records of invoices and payments, with
on-chain proof, for monthly books and tax. He needs read access to
everything, but must never be able to move money.

**Chidi, the Staff member (role: `member`).** Account manager at Adaeze's agency. He creates
customers and drafts and sends invoices for his projects, and wants to know
when a client has paid. He should not see the company balance or be able to
withdraw funds. **[Assumption A2]**

## 3. Jobs to be done

1. _When I finish work for a client abroad,_ I want to send a professional
   invoice in minutes, _so I get paid without friction._
2. _When a client pays,_ I want the money in my account in dollars within
   seconds, matched to the right invoice, _so I never reconcile by hand._
3. _When an invoice is late,_ I want polite reminders to go out without me
   remembering, _so I get paid without awkward conversations._
4. _When I review my business,_ I want to see what's owed, paid and overdue
   in one place, _so I can plan cash flow._
5. _When I move money out,_ I want to be sure exactly what I'm approving,
   _so a mistake or a bad actor can't drain my account._
6. _At month end,_ I (the accountant) want complete, exportable records,
   _so the books close in hours, not days._

## 4. MVP scope

| #   | Feature                      | Summary                                                                                            |
| --- | ---------------------------- | -------------------------------------------------------------------------------------------------- |
| F1  | **Signup & onboarding**      | Account, business profile, team roles, Stellar account set up for USDC                             |
| F2  | **Customers**                | Create, edit and search customers; see each customer's invoice history                             |
| F3  | **Invoices**                 | Create, send, track and void invoices in USD/USDC, with a PDF and a public payment page            |
| F4  | **USDC payments on Stellar** | Receive invoice payments, auto-match them, view balance, and withdraw with human approval          |
| F5  | **Dashboard**                | Outstanding, paid, overdue, balance, and recent activity                                           |
| F6  | **Invoice Agent**            | AI drafts invoices from plain language and drafts reminders. Humans review before anything is sent |

**Roles:** `owner` (everything, including withdrawals), `admin` (runs the
business: reads payments and balance, exports, manages members; cannot
withdraw), `member` (customers, invoices and the agent only). See
[system architecture §3](../architecture/system-architecture.md#3-multi-tenancy-model).

## 5. Post-MVP scope

- **Inventory:** products, stock levels, reorder points, stock on invoices.
- **Bookkeeping:** double-entry ledger, auto-categorised transactions,
  journal entries, accountant workflows.
- **Reports:** P&L, cash flow, aged receivables, tax summaries; exports for
  accounting software.
- **More agents:** Collections Agent (escalating follow-ups), Bookkeeping
  Agent (categorisation), Inventory Agent (reorder suggestions), Insights
  Agent (cash-flow questions in plain language).
- **Admin:** internal console for support, KYC review, risk flags and audit
  logs. Customer-facing audit log and fine-grained permissions.
- **Payments:** fiat off-ramp to local bank accounts via Stellar anchors, card
  payments, recurring invoices, payment links without an invoice, multi-sig for
  large withdrawals.

## 6. Explicitly out of scope

- Agents that sign, send or approve payments, at any amount (AGENTS.md).
- Trading, swapping, holding or speculating in crypto assets other than USDC
  (XLM only for network reserves and fees).
- Lending, credit, payroll, card issuing, POS hardware.
- Tax filing on the user's behalf.
- Native mobile apps (the web app is mobile-responsive).
- Blockchains other than Stellar.
- Non-custodial or browser-wallet signing for businesses in the MVP.
- Fiat off-ramp in the MVP (users withdraw USDC to their own Stellar
  address or exchange). **[Assumption A3]**

## 7. User stories and acceptance criteria

### F1. Signup & onboarding

**1.1** As an owner, I want to sign up with email or Google so I can start quickly.

- Email (with verification) or Google sign-in via Firebase Auth.
- After sign-in without a business, the user lands in onboarding.

**1.2** As an owner, I want to set up my business profile so my invoices look professional.

- Required: business name, country, default currency (USD or USDC). Optional: logo, address, tax ID.
- I see a branded invoice preview before finishing.

**1.3** As an owner, I want a USDC account created for my business so I can be paid.

- The system creates a Stellar account with a USDC trustline. Keys are custodial and KMS-encrypted (ADR 0005), and never shown or exported.
- Onboarding shows "Ready to receive USDC" only after the trustline is confirmed on-chain.
- The user must complete identity verification (KYC) before withdrawing. **[Assumption A4]**

**1.4** As an owner, I want to invite teammates with a role so they can help without excess access.

- Invite by email as `admin` or `member`. Invites expire after 7 days.
- Permissions are enforced server-side and in Firestore rules: members cannot see the balance or withdraw; admins cannot withdraw.

### F2. Customers

**2.1** As a member, I want to add a customer so I can invoice them.

- Required: name and email. Optional: company, address, country, tax ID, notes, default currency.
- Duplicate email within a business shows a warning.

**2.2** As a member, I want to find a customer and see their history.

- Search by name, company or email. Results appear in under 1 s for 1,000 customers.
- The customer page lists invoices with status and totals: outstanding, paid, overdue.

**2.3** As an owner, I want to archive a customer without losing history.

- Archived customers are hidden from pickers; their invoices remain intact.

### F3. Invoices

**3.1** As a member, I want to create an invoice from line items.

- Line items have description, quantity and unit price. Totals are computed exactly (no floating point), with optional tax and discount.
- Auto-numbered per business (e.g. INV-0001), with issue date, due date and currency (USD or USDC).
- Saved as **Draft** until sent.

**3.2** As a member, I want to send an invoice so the client can pay it.

- Sending emails the customer a branded message with a PDF and a link to a public payment page.
- Status becomes **Sent**. Sent invoices are read-only; changes require void and reissue.

**3.3** As a client (payer), I want to pay an invoice easily.

- The payment page shows the business, line items, amount in USDC, a QR code, the destination address and a unique memo, plus a "Pay with Stellar wallet" link (SEP-7).
- The page shows "Paid" within 10 s of on-chain confirmation.

**3.4** As an owner, I want invoice statuses to update automatically.

- Statuses: Draft → Sent → (Partially paid) → Paid, or Overdue after the due date, or Void.
- Every status change is timestamped in the invoice's activity history.

**3.5** As an admin (e.g. the accountant), I want to export invoices.

- CSV export filtered by date range and status, including transaction hashes for payments.

### F4. USDC payments on Stellar

**4.1** As an owner, I want incoming payments matched to invoices automatically.

- Payments with a matching memo apply to that invoice within 10 s of confirmation.
- Underpayment → **Partially paid** with the remaining balance. Overpayment → Paid, with the excess flagged for review.
- Unmatched payments appear in an "Unmatched" queue for manual assignment.

**4.2** As an owner, I want to see my balance and transaction history.

- Shows USDC balance, plus each transaction with date, amount, counterparty, linked invoice and a link to a block explorer.
- Hidden from members.

**4.3** As an owner, I want to withdraw USDC to my own address, safely.

- Only owners can create and approve withdrawals.
- A confirmation screen shows the exact amount, destination address, memo and network fee. Approval requires re-authentication.
- The API re-verifies that the proposal is unchanged before signing, and records who approved it, when and the transaction hash.
- First-time destination addresses need a second confirmation. **[Assumption A5]**

### F5. Dashboard

**5.1** As an owner, I want to see the health of my business at a glance.

- Cards: total outstanding, overdue (count and amount), paid this month, and USDC balance (owner and admin only).
- Recent activity: invoices sent, payments received, agent actions awaiting review.
- Loads in under 2 s at p75 on a 4G connection.

**5.2** As a member, I want to see my own work.

- Members see their invoices and statuses, with no balances.

### F6. Invoice Agent

**6.1** As an owner, I want to describe an invoice in plain language and get a draft.

- Example: "Invoice Acme Ltd $2,400 for the March brand refresh, due in 14 days."
- The agent returns a **Draft** invoice: matched customer, line items, amount, currency and due date, with uncertain fields highlighted.
- The agent never sends. A human reviews, edits and sends.
- If the customer is ambiguous or missing, the agent asks rather than guessing.

**6.2** As an owner, I want overdue invoices followed up for me.

- For each overdue invoice, the agent drafts a polite reminder adapted to how late it is.
- Reminders wait in a review queue. A human sends them, or opts in per business to auto-send reminders only. **[Assumption A6]**

**6.3** As an owner, I want to trust what the agent did.

- Every agent action is logged with its input, output and the reviewer's decision.
- Agent output is schema-validated (zod). Invalid output is discarded, never shown as fact.
- The agent cannot move money, change bank or wallet details, or delete data.

## 8. Success metrics

| Area           | Metric                                                         | MVP target (first 90 days) |
| -------------- | -------------------------------------------------------------- | -------------------------- |
| Activation     | New businesses that send a first invoice within 48 h of signup | ≥ 50%                      |
| Core value     | Median time from invoice sent to paid (USDC invoices)          | ≤ 5 days                   |
| Payments       | Invoices paid in USDC / invoices sent                          | ≥ 30%                      |
| Reconciliation | Payments auto-matched without manual action                    | ≥ 95%                      |
| Agent          | Agent drafts sent with only minor edits                        | ≥ 70%                      |
| Agent safety   | Agent-caused wrong amount or customer reaching a client        | 0                          |
| Retention      | Businesses active in month 3                                   | ≥ 40%                      |
| Trust          | Funds lost to platform security incidents                      | 0                          |
| Satisfaction   | Owner NPS                                                      | ≥ 40                       |

Targets are hypotheses, revisited after 50 businesses. **[Assumption A7]**

## 9. Risks and mitigations

| Risk                                                                                                                                                                                           | Impact                                         | Mitigation                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Regulatory: crypto/VASP licensing.** Nigeria's SEC and central bank rules for digital-asset businesses, plus money-transmission rules where payers live, may apply to custody and transfers. | Launch blocked, fines, forced shutdown         | Legal opinion per launch market before mainnet; partner with licensed custodians or anchors if required; geo-restrict where we can't comply                                                                           |
| **Regulatory: KYC/AML and tax.** Receiving cross-border funds triggers identity, sanctions and reporting duties.                                                                               | Account freezes, liability                     | KYC before withdrawals, sanctions screening on counterparties, transaction monitoring, clear records for tax                                                                                                          |
| **Key custody.** We hold keys that control customer funds.                                                                                                                                     | Loss of funds, existential trust damage        | ADR 0005: KMS envelope encryption, server-only signing, least-privilege IAM, audited decrypts, human approval, re-verification before signing; security audit and incident runbook before mainnet; multi-sig post-MVP |
| **AI mistakes.** The agent invents line items, picks the wrong customer or amount, or is prompt-injected via notes or emails.                                                                  | Wrong invoices, damaged client relationships   | Drafts only; highlighted uncertain fields; schema validation; no money or data-deleting tools; full action log; agent safety metric of 0 errors reaching clients                                                      |
| **Payer adoption.** Clients abroad may not hold USDC or a Stellar wallet.                                                                                                                      | Low payment rate, the core value is unrealised | Clear payer guide on the payment page; USD bank details as a fallback **[Assumption A8]**; card-to-USDC on-ramp post-MVP                                                                                              |
| **Irreversible payments.** Withdrawals to a wrong address cannot be recovered.                                                                                                                 | Permanent loss                                 | Address validation, confirmation screen, first-time-address double confirmation, optional allowlist                                                                                                                   |
| **USDC or issuer risk.** Depeg, or the issuer freezing funds.                                                                                                                                  | Value loss or frozen balances                  | Disclose clearly; monitor; consider multiple stablecoins post-MVP                                                                                                                                                     |
| **No off-ramp in MVP.** Users can't easily turn USDC into local currency.                                                                                                                      | Friction, churn                                | Guide users to reputable exchanges or anchors; prioritise an anchor integration post-MVP                                                                                                                              |
| **Connectivity and devices.** Mobile-first users on slow networks.                                                                                                                             | Poor experience                                | Performance budgets, responsive UI, lightweight payment page                                                                                                                                                          |

## 10. Open questions

- **A1** Launch market: Nigeria only, or several countries at once?
- **A2** Can members see payments for their own invoices?
- **A3** Is a naira off-ramp required for MVP?
- **A4** KYC: in-house or a provider, and is it required before receiving or only before withdrawing?
- **A5** Withdrawal limits, cooling-off periods or address allowlists?
- **A6** May reminders ever auto-send?
- **A7** Are these targets right?
- **A8** Should invoices offer a USD bank-transfer fallback?
