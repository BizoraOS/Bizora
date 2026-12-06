import type { NextConfig } from "next";

// Validate environment variables at startup: dev and build fail fast if any are missing or invalid.
import "./src/lib/env";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the Cloud Run container image.
  output: "standalone",
};

export default nextConfig;
