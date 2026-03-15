# ---------- Build Stage ----------
FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY prisma/ ./prisma/
RUN npx prisma generate

COPY src/ ./src/

# ---------- Runtime Stage ----------
FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache dumb-init

# Non-root user for security
RUN addgroup -g 1001 -S appgroup && adduser -S appuser -u 1001 -G appgroup

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/src ./src
COPY package*.json ./

USER appuser
EXPOSE 3000

HEALTHCHECK --interval=20s --timeout=3s --retries=5 CMD wget -qO- http://127.0.0.1:3000/health || exit 1

CMD ["dumb-init", "node", "src/index.js"]
