import type { Money } from "@stellaros/types";
import { formatMoney } from "@stellaros/utils";

// Temporary proof that the shared packages resolve in the web build; remove with real UI.
const sample: Money = { amount: "123456", currency: "USD" };

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2">
      <h1 className="text-4xl font-semibold tracking-tight">StellarOS</h1>
      <p className="text-sm text-neutral-500">
        Shared packages: {formatMoney(sample)}
      </p>
    </main>
  );
}
