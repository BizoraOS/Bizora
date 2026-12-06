import { z } from "zod";

/**
 * Environment variables for apps/web, validated at startup (imported by next.config.ts).
 *
 * Every variable here is NEXT_PUBLIC_*, so Next.js inlines it into the browser bundle.
 * Never put a secret in one. Server-only secrets belong to services/api.
 * Keep this schema and .env.example in sync.
 */
const envSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.url(),
  NEXT_PUBLIC_API_URL: z.url(),
  NEXT_PUBLIC_FIREBASE_API_KEY: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: z.string().min(1),
  NEXT_PUBLIC_FIREBASE_APP_ID: z.string().min(1),
  NEXT_PUBLIC_STELLAR_NETWORK: z.enum(["testnet", "mainnet"]),
  NEXT_PUBLIC_STELLAR_HORIZON_URL: z.url(),
});

// Each variable is referenced by its full name so Next.js can inline it into client bundles.
const parsed = envSchema.safeParse({
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  NEXT_PUBLIC_STELLAR_NETWORK: process.env.NEXT_PUBLIC_STELLAR_NETWORK,
  NEXT_PUBLIC_STELLAR_HORIZON_URL: process.env.NEXT_PUBLIC_STELLAR_HORIZON_URL,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables in apps/web:\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = parsed.data;
