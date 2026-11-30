FROM node:26-slim AS deps
WORKDIR /app/backend
# npm ci links @mearn/shared from ../shared, so it has to exist first
COPY shared/ /app/shared/
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:26-slim
ENV NODE_ENV=production
WORKDIR /app/backend
COPY --from=deps /app/shared /app/shared
COPY --from=deps /app/backend/node_modules ./node_modules
COPY backend/package.json ./
COPY backend/src ./src
COPY backend/public ./public
COPY backend/scripts ./scripts
COPY backend/seed-data ./seed-data
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
