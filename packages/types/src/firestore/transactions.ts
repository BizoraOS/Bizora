import { z } from "zod";
import { MoneySchema } from "../money.js";
import {
  ActorIdSchema,
  AuditFieldsSchema,
  StellarPublicKeySchema,
  StellarTxHashSchema,
} from "./common.js";

export const TransactionStatusSchema = z.enum([
  "pending_approval",
  "approved",
  "submitted",
  "confirmed",
  "failed",
  "rejected",
  "expired",
]);
export type TransactionStatus = z.infer<typeof TransactionStatusSchema>;

/**
 * businesses/{businessId}/transactions/{transactionId}
 * Every on-chain movement on a business wallet: incoming payments, withdrawals and account
 * setup. Outgoing transactions start as unsigned proposals and are signed only after an
 * owner approves exactly what was shown (proposalHash), per ADR 0005.
 */
export const TransactionSchema = z.object({
  walletId: z.string().min(1).max(128),
  direction: z.enum(["incoming", "outgoing"]),
  kind: z.enum([
    "payment_received",
    "withdrawal",
    "refund",
    "account_setup",
    "trustline",
  ]),
  status: TransactionStatusSchema,
  amount: MoneySchema,
  /** Network fee in XLM (often paid by the platform via fee bump). */
  fee: MoneySchema.nullable(),
  counterparty: StellarPublicKeySchema.nullable(),
  memo: z.string().max(64).nullable(),
  /** Unsigned transaction envelope shown for approval (outgoing only). */
  unsignedXdr: z.string().max(20_000).nullable(),
  /** SHA-256 of the approved proposal; re-checked before signing. */
  proposalHash: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .nullable(),
  proposedBy: ActorIdSchema.nullable(),
  approvedBy: ActorIdSchema.nullable(),
  approvedAt: z.date().nullable(),
  txHash: StellarTxHashSchema.nullable(),
  ledger: z.number().int().positive().nullable(),
  submittedAt: z.date().nullable(),
  confirmedAt: z.date().nullable(),
  failureReason: z.string().max(500).nullable(),
  ...AuditFieldsSchema.shape,
});
export type Transaction = z.infer<typeof TransactionSchema>;
