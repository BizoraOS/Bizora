# apps

User-facing applications deployed on their own.

- `web/`: Next.js (App Router) frontend with Tailwind CSS and shadcn/ui. Deployed to Cloud Run.

Apps use the shared `packages/*` code and never import from each other.
