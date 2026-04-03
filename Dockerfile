FROM node:20-alpine AS base
RUN apk add --no-cache openssl
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json* ./
RUN npm ci --only=production && npm cache clean --force

FROM base AS builder
COPY package.json package-lock.json* ./
RUN npm ci
COPY . .
RUN npx prisma generate

FROM base AS runner
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nutriflux
COPY --from=deps --chown=nutriflux:nodejs /app/node_modules ./node_modules
COPY --from=builder --chown=nutriflux:nodejs /app/node_modules/.prisma ./node_modules/.prisma
COPY --chown=nutriflux:nodejs . .
USER nutriflux
EXPOSE 3001
CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]
