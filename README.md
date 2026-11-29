# Date_Un_Leon
Es una aplicacion para conectar gente de la universidad , combinando sus gustos e intereses

Pasos para tener los servicios de postgres, prisma y todos los paquetes:

cp .env.example .env

pnpm install

docker compose up -d postgres

pnpm --filter @uniconnect/api exec prisma migrate dev

La API requiere que `JWT_SECRET` tenga al menos 32 caracteres. Cambia el valor
de ejemplo por un secreto aleatorio antes de usarla fuera de desarrollo.

## API

- `GET /health`: estado de la API.
- `GET /db-check`: comprueba la conexión con PostgreSQL.
- `POST /auth/register`: crea una cuenta y devuelve un token de acceso.
- `POST /auth/login`: inicia sesión con `identificador` (correo o username) y contraseña.
- `GET /users/me`: devuelve el perfil del usuario autenticado.
- `PATCH /users/me`: actualiza `nombre`, `apellidos`, `username`, `celular` o `carrera`.

El registro recibe `nombre`, `apellidos`, `username`, `correo`, `password`,
`celular` y `carrera`. Las rutas protegidas usan
`Authorization: Bearer <accessToken>`. Las contraseñas se guardan con scrypt,
nunca en texto plano.