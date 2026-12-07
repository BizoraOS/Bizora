import { describe, expect, it } from "vitest";

describe("@stellaros/stellar", () => {
  it("has a loadable entry point", async () => {
    await expect(import("./index.js")).resolves.toBeTypeOf("object");
  });
});
