FROM node:26-slim AS deps
WORKDIR /app/admin-dashboard
COPY shared/ /app/shared/
COPY admin-dashboard/package.json admin-dashboard/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:26-slim AS build
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app/admin-dashboard
COPY shared/ /app/shared/
COPY admin-dashboard/package.json admin-dashboard/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY admin-dashboard/ ./
RUN npm run build && rm -rf .next/cache

FROM node:26-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
WORKDIR /app/admin-dashboard
COPY --from=deps /app/shared /app/shared
COPY --from=deps /app/admin-dashboard/node_modules ./node_modules
COPY --from=build /app/admin-dashboard/package.json /app/admin-dashboard/next.config.ts /app/admin-dashboard/tsconfig.json ./
COPY --from=build /app/admin-dashboard/public ./public
# next start writes its runtime cache into .next
COPY --from=build --chown=node:node /app/admin-dashboard/.next ./.next
USER node
EXPOSE 3001
CMD ["node_modules/.bin/next", "start", "--port", "3001"]
