import { z } from "zod";
import { MoneySchema } from "../money.js";
import {
  AuditFieldsSchema,
  CurrencySchema,
  EntityRefSchema,
  IsoDateSchema,
} from "./common.js";

/** Chart-of-accounts code, e.g. "1010-usdc-wallet", "4000-revenue". */
export const AccountCodeSchema = z.string().regex(/^\d{4}-[a-z0-9-]{1,40}$/);

export const LedgerLineSchema = z.object({
  accountCode: AccountCodeSchema,
  direction: z.enum(["debit", "credit"]),
  amount: MoneySchema,
});
export type LedgerLine = z.infer<typeof LedgerLineSchema>;

/**
 * businesses/{businessId}/ledger_entries/{entryId}: double-entry journal (post-MVP).
 * Immutable: corrections are new reversing entries, never edits.
 */
export const LedgerEntrySchema = z
  .object({
    date: IsoDateSchema,
    description: z.string().min(1).max(500),
    currency: CurrencySchema,
    lines: z.array(LedgerLineSchema).min(2).max(50),
    /** Every accountCode in `lines`, for array-contains queries per account. */
    accountCodes: z.array(AccountCodeSchema).min(1),
    source: EntityRefSchema,
    status: z.enum(["posted", "reversed"]),
    reversalOf: z.string().max(128).nullable(),
    ...AuditFieldsSchema.shape,
  })
  .refine(
    (entry) =>
      entry.lines.every((line) => line.amount.currency === entry.currency),
    { error: "Every line must be in the entry currency", path: ["lines"] },
  )
  .refine(
    (entry) => {
      const sum = (direction: "debit" | "credit") =>
        entry.lines
          .filter((line) => line.direction === direction)
          .reduce((total, line) => total + BigInt(line.amount.amount), 0n);
      return sum("debit") === sum("credit");
    },
    { error: "Debits must equal credits", path: ["lines"] },
  )
  .refine(
    (entry) =>
      new Set(entry.lines.map((line) => line.accountCode)).size ===
        new Set(entry.accountCodes).size &&
      entry.lines.every((line) =>
        entry.accountCodes.includes(line.accountCode),
      ),
    {
      error: "accountCodes must list exactly the accounts in lines",
      path: ["accountCodes"],
    },
  );
export type LedgerEntry = z.infer<typeof LedgerEntrySchema>;
