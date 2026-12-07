import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // All suites share one emulator instance, so run them one at a time.
    fileParallelism: false,
    testTimeout: 20_000,
    hookTimeout: 30_000,
  },
});
