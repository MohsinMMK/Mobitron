# Production image for the Khanect VPS (see OPERATIONS.md, "VPS container").
# Plain multi-stage build: the VPS uses Docker's classic builder (no BuildKit
# mounts). Node matches .nvmrc.

FROM node:22.23.4-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

FROM node:22.23.4-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    BUILD_STANDALONE=1
# Next.js inlines NEXT_PUBLIC_* values at build time. Pass all three with
# --build-arg when Supabase is enabled; unset, they stay unset here too.
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG NEXT_PUBLIC_SITE_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22.23.4-bookworm-slim AS runner
WORKDIR /app
# The full 40-character commit SHA; the container health check compares it
# with the release the stack expects.
ARG SOURCE_COMMIT=unknown
RUN test "$SOURCE_COMMIT" != unknown \
 || { echo "Pass --build-arg SOURCE_COMMIT=\$(git rev-parse HEAD)" >&2; exit 1; }
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    SOURCE_COMMIT=${SOURCE_COMMIT}
RUN groupadd --system --gid 10001 mobitron \
 && useradd --system --uid 10001 --gid mobitron --no-create-home --shell /usr/sbin/nologin mobitron
# Application files stay root-owned and read-only to the app user; only the
# Next.js cache (a tmpfs in production) is writable.
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
RUN mkdir -p .next/cache && chown mobitron:mobitron .next/cache
USER 10001:10001
EXPOSE 3000
CMD ["node", "server.js"]
