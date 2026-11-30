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

Las pruebas de la API usan Jest y una base PostgreSQL separada de desarrollo.
Para preparar la base de test y ejecutar las comprobaciones:

```sh
docker compose up -d postgres-test
pnpm --filter @uniconnect/api db:test:migrate
pnpm test
pnpm coverage
```

La URL de test está en `TEST_DATABASE_URL` en `.env`; la configuración de
migraciones exige que apunte a `uniconnect_test` y no a la base de desarrollo.
