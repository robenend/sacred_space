FROM node:20-alpine AS build
RUN npm install -g pnpm@10

WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY web/package.json ./web/
COPY api/package.json ./api/
COPY mobile/package.json ./mobile/
COPY shared/ ./shared/

RUN pnpm install --frozen-lockfile --ignore-scripts

COPY web/ ./web/
RUN pnpm --filter web build

FROM nginx:alpine
COPY --from=build /app/web/dist /usr/share/nginx/html
COPY web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]