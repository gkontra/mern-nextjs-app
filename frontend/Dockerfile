FROM node:26-slim AS build
ARG VITE_API_URL
ARG VITE_USE_MOCK_API=false
RUN test -n "$VITE_API_URL" || { echo "Build arg VITE_API_URL is missing, e.g. https://api.js-lernen.de/api" >&2; exit 1; }
WORKDIR /app/frontend
COPY shared/ /app/shared/
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM nginx:1-alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html
EXPOSE 80
