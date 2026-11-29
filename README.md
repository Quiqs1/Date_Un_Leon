# Date Un León

Date Un León es una aplicación para conectar estudiantes de la comunidad universitaria mediante sus gustos, pasatiempos e intereses.

## Instalación

Configura las variables de entorno, instala las dependencias y levanta PostgreSQL:

```powershell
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

Para comprobar la API:

```powershell
pnpm --filter @uniconnect/api typecheck
pnpm --filter @uniconnect/api test
```
