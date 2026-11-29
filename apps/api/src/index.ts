import 'dotenv/config';
import app from './app.js';
import { validateAuthConfig } from './shared/auth.js';

const PORT = Number(process.env.PORT ?? 4000);

validateAuthConfig();
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
