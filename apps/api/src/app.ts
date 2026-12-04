import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import { errorHandler } from './shared/error-handler.js';
import prisma from './db.js';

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
  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins?.length ? allowedOrigins : false,
      methods: ['GET', 'HEAD', 'OPTIONS', 'POST', 'PATCH'],
    }),
  );
  app.use(express.json({ limit: '16kb' }));
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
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
  app.use(errorHandler);

  return app;
}

const app = createApp();

export { app };
export default app;
