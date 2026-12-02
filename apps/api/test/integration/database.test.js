import request from 'supertest';
import { app } from '../../dist/src/index.js';
import prisma from '../../dist/src/db.js';

afterAll(async () => {
  await prisma.$disconnect();
});

test('GET /db-check connects to the migrated test database', async () => {
  const response = await request(app).get('/db-check');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({
    status: 'ok',
    message: 'Conexión a la base de datos exitosa',
  });
  await expect(prisma.user.count()).resolves.toBeGreaterThanOrEqual(0);
});
