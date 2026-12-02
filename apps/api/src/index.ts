import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import app from './app.js';
import { validateAuthConfig } from './shared/auth.js';
import { createPostImageUploadUrl } from './storage.js';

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

app.post('/uploads/presign', async (req, res) => {
  try {
    const { contentType, contentLength } = req.body;

    if (!contentType || typeof contentLength !== 'number') {
      res.status(400).json({ error: 'Faltan contentType o contentLength' });
      return;
    }

    const result = await createPostImageUploadUrl(contentType, contentLength);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error al generar URL';
    res.status(400).json({ error: message });
  }
});
