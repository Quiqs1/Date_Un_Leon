import { jest } from '@jest/globals';
import request from 'supertest';
import { app } from '../../dist/src/index.js';
import { createApp } from '../../dist/src/app.js';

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

  expect(response.headers['content-security-policy']).toBeDefined();
  expect(response.headers['x-frame-options']).toBe('SAMEORIGIN');
  expect(response.headers['x-content-type-options']).toBe('nosniff');
  expect(response.headers['strict-transport-security']).toBeDefined();
  expect(response.headers['x-powered-by']).toBeUndefined();
});

test('CORS allows configured origins and supported methods', async () => {
  const testApp = createApp({ allowedOrigins: ['https://allowed.example'] });
  const response = await request(testApp)
    .options('/health')
    .set('Origin', 'https://allowed.example')
    .set('Access-Control-Request-Method', 'PUT');

  expect(response.headers['access-control-allow-origin']).toBe(
    'https://allowed.example',
  );
  expect(response.headers['access-control-allow-methods']).toContain('PATCH');
  expect(response.headers['access-control-allow-methods']).toContain('PUT');
  expect(response.headers['access-control-allow-methods']).not.toContain('DELETE');
});

test('CORS does not allow unconfigured origins', async () => {
  const testApp = createApp({ allowedOrigins: ['https://allowed.example'] });
  const response = await request(testApp)
    .get('/health')
    .set('Origin', 'https://rejected.example');

  expect(response.headers['access-control-allow-origin']).toBeUndefined();
});

test('rate limit rejects requests after the configured limit', async () => {
  const testApp = createApp({ allowedOrigins: [] });
  let response;

  for (let requestNumber = 0; requestNumber < 101; requestNumber += 1) {
    response = await request(testApp).get('/health');
  }

  expect(response.status).toBe(429);
  expect(response.headers['ratelimit']).toBeDefined();
  expect(response.headers['x-ratelimit-limit']).toBeUndefined();
});

test('GET /db-check hides internal database errors', async () => {
  const internalError = 'private database connection detail';
  const testApp = createApp({
    connectDatabase: async () => {
      throw new Error(internalError);
    },
  });

  const errorLog = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const response = await request(testApp).get('/db-check');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ocurrió un error interno.',
      },
    });
    expect(response.text).not.toContain(internalError);
  } finally {
    errorLog.mockRestore();
  }
});
