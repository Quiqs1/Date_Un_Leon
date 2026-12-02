# Date Un León

Date Un León es una aplicación para conectar estudiantes de la comunidad universitaria mediante sus gustos, pasatiempos e intereses.

## Instalación

Configura las variables de entorno, instala las dependencias y levanta PostgreSQL:

```sh
cp .env.example .env
pnpm install
docker compose up -d postgres
pnpm --filter @uniconnect/api exec prisma migrate dev
```

Reemplaza los valores de ejemplo de `.env`, especialmente `POSTGRES_PASSWORD`,
`S3_SECRET_KEY` y `JWT_SECRET`. El secreto JWT debe tener al menos 32 caracteres.
`EXPO_PUBLIC_API_URL` debe apuntar a la API; para un emulador Android usa
`http://10.0.2.2:4000`, y para un teléfono físico usa la IP local de tu computadora.

## API

- `GET /health`: estado de la API.
- `GET /db-check`: comprueba la conexión con PostgreSQL.
- `POST /api/auth/register`: crea una cuenta y devuelve un token de acceso.
- `POST /api/auth/login`: inicia sesión con `identificador` (correo o username) y contraseña.
- `GET /api/users/me`: devuelve el perfil del usuario autenticado.
- `PATCH /api/users/me`: actualiza `nombre`, `apellidos`, `username`, `celular` o `carrera`.

El registro recibe `nombre`, `apellidos`, `username`, `correo`, `password`,
`celular` y `carrera`. Las rutas protegidas usan
`Authorization: Bearer <accessToken>`. Las contraseñas se guardan con scrypt,
nunca en texto plano.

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

Para comprobar la API:

```sh
pnpm --filter @uniconnect/api typecheck
pnpm --filter @uniconnect/api test
```