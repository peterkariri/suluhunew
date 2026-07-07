# Multi-stage build for the Suluhu API (NestJS).
# Built from the repo root so workspace packages are available:
#   docker build -f apps/api/Dockerfile -t suluhu-api .

# ---- deps ----
FROM node:20-alpine AS deps
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/ui/package.json packages/ui/
COPY apps/api/package.json apps/api/
RUN npm ci

# ---- build ----
FROM node:20-alpine AS build
WORKDIR /app
RUN apk add --no-cache openssl
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run -w @suluhu/shared build \
  && npm run -w @suluhu/api db:generate \
  && npm run -w @suluhu/api build

# ---- runtime ----
FROM node:20-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
# Runs as root so the SQLite file's directory (a mounted volume or /tmp) is
# writable regardless of mount ownership. Acceptable for this single-container
# deploy; switch to a non-root user + owned writable volume if hardening.
RUN apk add --no-cache openssl tini
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/packages/shared/dist ./packages/shared/dist
COPY --from=build /app/packages/shared/package.json ./packages/shared/package.json
COPY --from=build /app/apps/api/dist ./apps/api/dist
COPY --from=build /app/apps/api/package.json ./apps/api/package.json
COPY --from=build /app/apps/api/prisma ./apps/api/prisma
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:4000/api/v1/health/live || exit 1
ENTRYPOINT ["/sbin/tini", "--"]
# Apply pending migrations (creates the SQLite schema on first boot / fresh
# disk), then start the API.
CMD ["sh", "-c", "cd apps/api && npx prisma migrate deploy && node dist/main.js"]
