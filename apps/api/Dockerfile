# Production image for the API. Build from the repository root:
#   docker build -f apps/api/Dockerfile -t ivaadrop-api .
ARG NODE_VERSION=22.22.0

FROM node:${NODE_VERSION}-bookworm-slim AS base
RUN corepack enable
WORKDIR /app

# Build: install, generate the Prisma client, compile the workspace packages and the API,
# then drop development dependencies.
FROM base AS build
COPY . .
# The root `prepare` script installs git hooks with husky, which is not needed in an image.
RUN npm pkg delete scripts.prepare
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --filter @ivaadrop/api...
RUN pnpm --filter @ivaadrop/api db:generate \
    && pnpm --filter @ivaadrop/api... run build
# A filtered install does not remove what the first one added, so start from empty folders.
RUN rm -rf node_modules apps/*/node_modules packages/*/node_modules
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prod --filter @ivaadrop/api...

# Runtime: compiled output and production dependencies only, as the unprivileged `node` user.
FROM node:${NODE_VERSION}-bookworm-slim AS runtime
# Prisma's migration engine needs OpenSSL; ca-certificates lets it verify TLS connections.
RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/packages/contracts/package.json /app/packages/contracts/
COPY --from=build --chown=node:node /app/packages/contracts/node_modules /app/packages/contracts/node_modules
COPY --from=build --chown=node:node /app/packages/contracts/dist /app/packages/contracts/dist
COPY --from=build --chown=node:node /app/packages/utils/package.json /app/packages/utils/
COPY --from=build --chown=node:node /app/packages/utils/node_modules /app/packages/utils/node_modules
COPY --from=build --chown=node:node /app/packages/utils/dist /app/packages/utils/dist
COPY --from=build --chown=node:node /app/apps/api/package.json /app/apps/api/prisma.config.ts /app/apps/api/
COPY --from=build --chown=node:node /app/apps/api/node_modules /app/apps/api/node_modules
COPY --from=build --chown=node:node /app/apps/api/prisma /app/apps/api/prisma
COPY --from=build --chown=node:node /app/apps/api/dist /app/apps/api/dist
WORKDIR /app/apps/api
USER node
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --start-period=20s --retries=3 \
    CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT ?? 4000}/health`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "dist/main.js"]
