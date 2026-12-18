# Production build of the web app, served by nginx together with the API on
# one address (see infra/docker/nginx.conf). Build context is the repo root
# because apps/web uses the packages/shared workspace.
FROM node:22-alpine AS build
WORKDIR /repo

# npm ci checks the whole lockfile, so every workspace's package.json is needed,
# but only apps/web and packages/shared are installed.
COPY package.json package-lock.json ./
COPY apps/web/package.json apps/web/
COPY apps/mobile/package.json apps/mobile/
COPY packages/shared/package.json packages/shared/
RUN npm ci --workspace=apps/web --workspace=packages/shared --include-workspace-root

COPY packages/shared packages/shared
COPY apps/web apps/web
# Same origin as the page: nginx forwards /api to the API container.
ENV VITE_API_URL=/api/v1
RUN npm run build --workspace=apps/web

FROM nginx:1.29-alpine
COPY infra/docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/web/dist /usr/share/nginx/html
EXPOSE 80
