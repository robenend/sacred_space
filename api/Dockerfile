FROM node:20-alpine
RUN npm install -g pnpm@10

WORKDIR /app
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY api/package.json ./api/
COPY web/package.json ./web/
COPY mobile/package.json ./mobile/
COPY shared/ ./shared/

RUN pnpm install --frozen-lockfile --ignore-scripts

COPY api/ ./api/
RUN pnpm --filter api exec prisma generate
RUN pnpm --filter api build

EXPOSE 3000
CMD ["sh", "-c", "pnpm --filter api db:push && node api/dist/main.js"]