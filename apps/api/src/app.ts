import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import { errorHandler } from './shared/error-handler.js';
import prisma from './db.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '16kb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'API Date Un Leon funcionando' });
});

app.get('/db-check', async (_req, res) => {
  await prisma.$connect();
  res.json({ status: 'ok', message: 'Conexión a la base de datos exitosa' });
});

app.use('/auth', authRoutes);
app.use('/users', usersRoutes);
app.use(errorHandler);

export default app;
