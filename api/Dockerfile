# ── Dev stage ─────────────────────────────────────────────────────────────────
FROM node:20-alpine AS dev

WORKDIR /app

COPY package*.json ./
RUN npm ci

EXPOSE 4000
CMD ["npm", "run", "dev"]

# ── Prod stage ────────────────────────────────────────────────────────────────
FROM node:20-alpine AS prod

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

EXPOSE 4000
CMD ["node", "index.js"]
