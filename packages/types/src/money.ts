import { z } from "zod";

/**
 * An amount of money as an integer count of the currency's minor units, held in a
 * string so it never passes through floating point (e.g. "1999" USD = $19.99,
 * "10000000" USDC = 1 USDC on Stellar, which uses 7 decimals).
 * Negative amounts are allowed for refunds and ledger entries.
 */
export const MoneySchema = z.object({
  amount: z
    .string()
    .regex(
      /^(0|-?[1-9]\d*)$/,
      "Amount must be an integer string of minor units",
    ),
  /** ISO 4217 code ("USD") or Stellar asset code ("USDC"), uppercase. */
  currency: z.string().regex(/^[A-Z0-9]{3,12}$/, "Invalid currency code"),
});

export type Money = z.infer<typeof MoneySchema>;
