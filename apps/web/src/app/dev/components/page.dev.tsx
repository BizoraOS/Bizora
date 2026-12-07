import { ThemeToggle } from "@stellaros/ui/components/theme-toggle";
import type { Metadata } from "next";
import { ComponentGallery } from "./component-gallery";

// Dev only: the .dev.tsx extension is routed only under `next dev` (see next.config.ts).
export const metadata: Metadata = {
  title: "Components · StellarOS dev",
  robots: { index: false },
};

const PANELS = [
  { theme: "light", label: "Light" },
  { theme: "dark", label: "Dark" },
] as const;

export default function ComponentsPage() {
  return (
    <div className="mx-auto max-w-[1600px] px-6 py-12 sm:px-10">
      <header className="mb-10 flex items-start justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Component gallery
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Every @stellaros/ui component, side by side in light and dark.
            Overlays (dialog, sheet, menu, select, tooltip, toast) open above
            the page, so they follow the page theme: use the toggle to check
            them in both.
          </p>
        </div>
        <ThemeToggle />
      </header>

      <div className="grid gap-8 xl:grid-cols-2">
        {PANELS.map(({ theme, label }) => (
          <section
            key={theme}
            className={`${theme} rounded-2xl border bg-background p-8 text-foreground`}
          >
            <p className="mb-8 text-sm font-medium">{label}</p>
            <ComponentGallery />
          </section>
        ))}
      </div>
    </div>
  );
}
