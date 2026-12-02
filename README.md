# Date_Un_Leon
Es una aplicacion para conectar gente de la universidad , combinando sus gustos e intereses

Pasos para tener los servicios de postgres, prisma y todos los paquetes:

cp .env.example .env

pnpm install

docker compose up -d postgres

pnpm --filter @uniconnect/api exec prisma migrate dev

## Calidad y pruebas

ESLint se ejecuta en todos los paquetes con:

```sh
pnpm lint
pnpm typecheck
```

Las pruebas unitarias de la API no requieren PostgreSQL:

```sh
pnpm test
pnpm coverage
```

Las pruebas de integración sí requieren PostgreSQL. Usan exclusivamente
`TEST_DATABASE_URL` (base `uniconnect_test`), aplican las migraciones antes de
ejecutar Jest y cierran el cliente Prisma al terminar:

```sh
docker compose up -d --wait postgres-test
pnpm test:integration
```

La configuración rechaza una URL ausente, una URL igual a `DATABASE_URL` o una
base con otro nombre. En `.env.example`, la base de test está en el puerto
5433 y separada de la base de desarrollo.
