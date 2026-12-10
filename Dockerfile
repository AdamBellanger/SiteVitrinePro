# syntax=docker/dockerfile:1
# ──────────────────────────────────────────────────────────────
#  Image du site, en plusieurs étapes :
#   deps    → toutes les dépendances npm (compilation incluse)
#   builder → build Next.js en mode « standalone »
#   tools   → migrations Prisma, sauvegarde, réinitialisation admin
#   runner  → image finale, légère, lancée en utilisateur non root
#  Utilisation : voir README (« Mise en ligne »), via docker compose.
# ──────────────────────────────────────────────────────────────

ARG NODE_VERSION=24

FROM node:${NODE_VERSION}-bookworm-slim AS base
# openssl : requis par le moteur de migration Prisma
RUN apt-get update && \
    apt-get install -y --no-install-recommends openssl && \
    rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    NPM_CONFIG_UPDATE_NOTIFIER=false \
    DATABASE_URL=file:./data/site.db

# ── Dépendances ───────────────────────────────────────────────
FROM base AS deps
# Outils de compilation, au cas où better-sqlite3 n'aurait pas de binaire précompilé
RUN apt-get update && \
    apt-get install -y --no-install-recommends python3 make g++ && \
    rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

# ── Build ─────────────────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Les variables NEXT_PUBLIC_ sont figées dans le code au moment du build
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_CONTACT_EMAIL
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
    NEXT_PUBLIC_CONTACT_EMAIL=${NEXT_PUBLIC_CONTACT_EMAIL} \
    NEXT_OUTPUT=standalone \
    NODE_ENV=production
RUN npx prisma generate && npx next build

# ── Outils (migrations, sauvegarde, secours admin) ────────────
# Installation minimale (CLI Prisma, dotenv, better-sqlite3) aux versions exactes du projet,
# plutôt que toutes les dépendances de développement
FROM deps AS tools-deps
WORKDIR /tools
RUN --mount=type=cache,target=/root/.npm \
    v() { node -p "require('/app/node_modules/$1/package.json').version"; } && \
    echo '{"private":true}' > package.json && \
    npm install --no-audit --no-fund --omit=dev \
      "prisma@$(v prisma)" "dotenv@$(v dotenv)" "better-sqlite3@$(v better-sqlite3)"

FROM base AS tools
ENV NODE_ENV=production
COPY --from=tools-deps /tools/node_modules ./node_modules
COPY package.json prisma.config.ts ./
COPY prisma ./prisma
COPY scripts ./scripts
RUN mkdir -p data && chown -R node:node data
USER node
CMD ["node_modules/.bin/prisma", "migrate", "deploy"]

# ── Image finale ──────────────────────────────────────────────
FROM base AS runner
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
RUN mkdir -p data && chown node:node data
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
