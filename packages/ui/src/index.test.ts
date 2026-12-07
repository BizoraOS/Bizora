import { describe, expect, it } from "vitest";

describe("@stellaros/ui", () => {
  it("has a loadable entry point", async () => {
    await expect(import("./index.js")).resolves.toBeTypeOf("object");
  });
});
