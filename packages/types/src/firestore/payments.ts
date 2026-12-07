import { z } from "zod";
import { MoneySchema } from "../money.js";
import {
  ActorIdSchema,
  AuditFieldsSchema,
  StellarPublicKeySchema,
  StellarTxHashSchema,
} from "./common.js";

/**
 * businesses/{businessId}/payments/{paymentId}
 * An incoming payment applied (or waiting to be applied) to an invoice. The document id is
 * the Horizon operation id, which makes applying a payment idempotent.
 */
export const PaymentSchema = z.object({
  invoiceId: z.string().max(128).nullable(),
  customerId: z.string().max(128).nullable(),
  walletId: z.string().min(1).max(128),
  /** The transactions/{id} document for the on-chain transfer. */
  transactionId: z.string().min(1).max(128),
  amount: MoneySchema,
  matchStatus: z.enum([
    "matched",
    "overpaid",
    "unmatched",
    "manually_assigned",
  ]),
  stellarOperationId: z.string().regex(/^\d{1,20}$/),
  txHash: StellarTxHashSchema,
  fromAccount: StellarPublicKeySchema,
  memo: z.string().max(64).nullable(),
  receivedAt: z.date(),
  assignedBy: ActorIdSchema.nullable(),
  assignedAt: z.date().nullable(),
  ...AuditFieldsSchema.shape,
});
export type Payment = z.infer<typeof PaymentSchema>;
