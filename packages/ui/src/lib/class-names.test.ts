import { cn } from "cn";
import { describe, expect, it } from "vitest";

// Components rely on cn letting a caller's className override their defaults.
describe("cn", () => {
  it("merges conditional classes and lets later Tailwind classes win", () => {
    const button = (disabled: boolean) =>
      cn("px-4 py-2", disabled && "opacity-50", "px-6");
    expect(button(false)).toBe("py-2 px-6");
    expect(button(true)).toBe("py-2 opacity-50 px-6");
    expect(cn("bg-primary text-sm", "bg-card")).toBe("text-sm bg-card");
  });
});
