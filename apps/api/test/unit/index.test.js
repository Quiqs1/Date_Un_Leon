import request from 'supertest';
import { app } from '../../dist/src/index.js';

test('GET /health returns service status', async () => {
  const response = await request(app).get('/health');

  expect(response.status).toBe(200);
  expect(response.body).toEqual({
    status: 'ok',
    message: 'API Date Un Leon funcionando',
  });
});

test('API responses include security headers', async () => {
  const response = await request(app).get('/health');

  expect(response.headers['x-content-type-options']).toBe('nosniff');
  expect(response.headers['x-powered-by']).toBeUndefined();
});
