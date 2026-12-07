import type { Money } from "@stellaros/types";
import { formatMoney } from "@stellaros/utils";
import { cn } from "cn";

export interface MoneyDisplayProps {
  money: Money;
  /** "always" prefixes positive amounts with "+" (e.g. activity feeds). */
  signDisplay?: "auto" | "always";
  /** Color positive amounts green and negative red (activity feeds, deltas). */
  colored?: boolean;
  /** Formatting locale; defaults to en-US. Pass the business locale (e.g. "en-NG"). */
  locale?: string;
  className?: string;
}

/**
 * The only way to show money in the UI. Exact (BigInt-based formatMoney), always with its
 * currency, in the mono font with tabular numbers so columns line up.
 */
export function MoneyDisplay({
  money,
  signDisplay = "auto",
  colored = false,
  locale,
  className,
}: MoneyDisplayProps) {
  const minor = BigInt(money.amount);
  const formatted = formatMoney(money, locale);
  const text =
    signDisplay === "always" && minor > 0n ? `+${formatted}` : formatted;

  return (
    <span
      data-slot="money"
      className={cn(
        "font-mono tabular-nums whitespace-nowrap",
        minor === 0n && "text-muted-foreground",
        colored && minor > 0n && "text-success",
        colored && minor < 0n && "text-danger",
        className,
      )}
    >
      {text}
    </span>
  );
}
