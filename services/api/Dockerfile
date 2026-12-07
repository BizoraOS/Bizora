# syntax=docker/dockerfile:1
# Production image for services/api on Cloud Run. Build from the repo root:
#   docker build -f services/api/Dockerfile -t stellaros-api .

ARG NODE_VERSION=26.14.0

FROM node:${NODE_VERSION}-slim AS base
RUN npm install -g pnpm@12.26.0 && npm cache clean --force
WORKDIR /repo

# 1. Prune the monorepo to the api and the workspace packages it depends on.
FROM base AS pruner
COPY . .
RUN pnpm dlx turbo@2.11.13 prune @stellaros/api --docker

# 2. Install (layer cached until the lockfile changes), build, then extract a
#    self-contained production bundle: compiled code + prod-only node_modules.
FROM base AS builder
COPY --from=pruner /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=pruner /repo/out/full/ .
RUN pnpm turbo run build --filter=@stellaros/api \
  && pnpm deploy --filter=@stellaros/api --prod --legacy /out

# 3. Minimal runtime. Files stay root-owned (read-only to the app); the process
#    runs as the unprivileged "node" user that ships with the image.
FROM node:${NODE_VERSION}-slim AS runner
ENV NODE_ENV=production \
    PORT=8080
WORKDIR /app
COPY --from=builder /out .
USER node
EXPOSE 8080
CMD ["node", "dist/main.js"]
