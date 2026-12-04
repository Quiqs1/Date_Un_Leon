import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import socialRoutes from './modules/social/social.routes.js';
import matchesRoutes from './modules/matches/matches.routes.js';
import { errorHandler } from './shared/error-handler.js';
import prisma from './db.js';
import { requireAuth } from './shared/auth.js';
import { AppError } from './shared/app-error.js';
import { createPostImageUploadUrl } from './storage.js';

interface AppOptions {
  allowedOrigins?: string[];
  connectDatabase?: () => Promise<void>;
}

export function createApp({
  allowedOrigins = process.env.CORS_ORIGINS
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  connectDatabase = () => prisma.$connect(),
}: AppOptions = {}) {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins?.length ? allowedOrigins : false,
      methods: ['GET', 'HEAD', 'OPTIONS', 'POST', 'PATCH', 'PUT'],
    }),
  );
  app.use('/users/me/photo', express.json({ limit: '2mb' }));
  app.use(express.json({ limit: '16kb' }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      skip: (req) => req.path.startsWith('/social'),
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    }),
  );

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', message: 'API Date Un Leon funcionando' });
  });

  app.get('/db-check', async (_req, res) => {
    await connectDatabase();
    res.json({ status: 'ok', message: 'Conexión a la base de datos exitosa' });
  });

  app.use('/auth', authRoutes);
  app.use('/users', usersRoutes);
  app.use('/social', socialRoutes);
  app.use('/matches', matchesRoutes);
  app.post('/uploads/presign', requireAuth, async (req, res, next) => {
    try {
      const { contentType, contentLength } = req.body;

      if (!contentType || typeof contentLength !== 'number') {
        next(new AppError('Faltan contentType o contentLength', 400, 'BAD_REQUEST'));
        return;
      }

      const result = await createPostImageUploadUrl(contentType, contentLength);
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error al generar URL';
      next(new AppError(message, 400, 'UPLOAD_ERROR'));
    }
  });

  app.use(errorHandler);

  return app;
}

const app = createApp();

export { app };
export default app;