import { BusinessIdSchema } from "@stellaros/types";
import { describe, expect, it } from "vitest";
import {
  addDays,
  addMoney,
  compareMoney,
  createId,
  daysBetween,
  formatMoney,
  multiplyMoney,
  subtractMoney,
  toIsoDate,
} from "./index.js";

const usd = (amount: string) => ({ amount, currency: "USD" });

describe("money", () => {
  it("does exact integer arithmetic (0.1 + 0.2 really is 0.3)", () => {
    expect(addMoney(usd("10"), usd("20"))).toEqual(usd("30"));
    expect(subtractMoney(usd("10"), usd("25"))).toEqual(usd("-15"));
    expect(multiplyMoney(usd("1999"), 3)).toEqual(usd("5997"));
    expect(compareMoney(usd("5"), usd("7"))).toBe(-1);
    expect(() => addMoney(usd("1"), { amount: "1", currency: "EUR" })).toThrow(
      /Currency mismatch/,
    );
    expect(() => multiplyMoney(usd("1"), 1.5)).toThrow(RangeError);
  });

  it("formats beyond float precision without losing a cent", () => {
    expect(formatMoney(usd("123456"))).toBe("$1,234.56");
    expect(formatMoney(usd("-5"))).toBe("-$0.05");
    // 2^63 cents: a float would round this; BigInt + string formatting does not.
    expect(formatMoney(usd("9223372036854775807"))).toBe(
      "$92,233,720,368,547,758.07",
    );
    expect(formatMoney({ amount: "1000", currency: "JPY" })).toBe("¥1,000");
    expect(formatMoney({ amount: "15000000", currency: "USDC" })).toBe(
      "1.50 USDC",
    );
    expect(formatMoney({ amount: "1", currency: "USDC" })).toBe(
      "0.0000001 USDC",
    );
  });
});

describe("dates and ids", () => {
  it("works in UTC calendar days", () => {
    const due = new Date("2026-12-07T23:30:00Z");
    expect(toIsoDate(addDays(due, 30))).toBe("2027-01-06");
    expect(daysBetween(due, new Date("2026-12-10T00:15:00Z"))).toBe(3);
  });

  it("creates Firestore-safe ids", () => {
    const id = createId();
    expect(id).toHaveLength(20);
    expect(BusinessIdSchema.safeParse(id).success).toBe(true);
    expect(createId()).not.toBe(id);
  });
});
