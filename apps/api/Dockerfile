FROM node:22-alpine AS base
RUN corepack enable && apk add --no-cache openssl
WORKDIR /apps

FROM base AS pruner
COPY . .
RUN npm install -g turbo
RUN turbo prune @uniconnect/api --docker

FROM base AS builder 

ENV DATABASE_URL=postgresql://prisma:generate-only@localhost:5432/prisma

COPY --from=pruner /apps/out/json/ .


RUN pnpm install --frozen-lockfile


COPY --from=pruner /apps/out/full/ .


RUN pnpm --filter @uniconnect/api exec prisma generate 
RUN pnpm --filter @uniconnect/api build

RUN pnpm --filter @uniconnect/api deploy --prod --legacy /prod/api

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app

COPY --from=builder /prod/api ./

COPY --from=builder /apps/apps/api/dist ./dist

COPY --from=builder /apps/apps/api/prisma ./prisma

RUN DATABASE_URL=postgresql://prisma:generate-only@localhost:5432/prisma pnpm exec prisma generate \
    && addgroup -S app \
    && adduser -S app -G app \
    && chown -R app:app /app
USER app
EXPOSE 4000

CMD ["sh", "-c", "node dist/src/index.js || node dist/index.js || (ls -laR dist && exit 1)"]