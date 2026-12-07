import { describe, expect, it } from "vitest";
import { formatPercentChange, shortenAddress } from "./format";

const ADDRESS = "GDQP2KPQGKIHYJGXNUIYOMHARUARCA7DJT5FO2FFOOKY3B2WSQHG4W37";

describe("shortenAddress", () => {
  it("keeps the first and last characters with an ellipsis", () => {
    expect(shortenAddress(ADDRESS)).toBe("GDQP…4W37");
    expect(shortenAddress(ADDRESS, 6, 6)).toBe("GDQP2K…HG4W37");
  });

  it("returns short values unchanged", () => {
    expect(shortenAddress("GABC")).toBe("GABC");
    expect(shortenAddress("GABCD1234")).toBe("GABCD1234");
  });
});

describe("formatPercentChange", () => {
  it("signs changes and drops the sign at zero", () => {
    expect(formatPercentChange(12.4)).toBe("+12.4%");
    expect(formatPercentChange(-3)).toBe("-3%");
    expect(formatPercentChange(0)).toBe("0%");
  });
});
