import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import app from './app.js';
import { validateAuthConfig } from './shared/auth.js';

const PORT = Number(process.env.PORT ?? 4000);

export { app };

const isMainModule =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  validateAuthConfig();
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
}
