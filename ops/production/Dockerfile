FROM node:24-alpine AS builder

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

FROM node:24-alpine AS runner

WORKDIR /app
ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder --chown=node:node /app/dist ./dist
COPY --from=builder --chown=node:node /app/src/shared/infrastructure/database/migrations ./src/shared/infrastructure/database/migrations

RUN mkdir -p /app/uploads/reports && chown -R node:node /app/uploads

USER node

EXPOSE 3000

CMD ["node", "dist/main.js"]
