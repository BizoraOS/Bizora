import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Validate environment variables at startup: dev and build fail fast if any are missing or invalid.
import "./src/lib/env";

export default function nextConfig(phase: string): NextConfig {
  return {
    // Self-contained server bundle for the Cloud Run container image.
    output: "standalone",
    // @stellaros/ui ships TypeScript source (shadcn monorepo layout); Next compiles it.
    transpilePackages: ["@stellaros/ui"],
    // Routes named page.dev.tsx (e.g. /dev/components) exist only under `next dev`:
    // production builds never compile or ship them.
    pageExtensions:
      phase === PHASE_DEVELOPMENT_SERVER
        ? ["dev.tsx", "tsx", "ts"]
        : ["tsx", "ts"],
  };
}
