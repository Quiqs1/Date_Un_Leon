import { randomInt, randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '../../dist/src/index.js';
import prisma from '../../dist/src/db.js';

const userPrefix = `test${randomUUID().replaceAll('-', '').slice(0, 12)}`;
const careerName = `Integration test ${userPrefix}`;
const password = 'valid-test-password';

function registrationData(suffix) {
  return {
    nombre: 'Test',
    apellidos: 'User',
    username: `${userPrefix}${suffix}`,
    correo: `${userPrefix}${suffix}@anahuac.mx`,
    celular: String(randomInt(1_000_000_000, 10_000_000_000)),
    carrera: careerName,
    password,
  };
}

afterAll(async () => {
  await prisma.user.deleteMany({ where: { username: { startsWith: userPrefix } } });
  await prisma.carrera.deleteMany({ where: { nombre: careerName } });
  await prisma.$disconnect();
});

test('registration hashes passwords and authentication responses omit them', async () => {
  const data = registrationData('valid');
  const registration = await request(app).post('/auth/register').send(data);

  expect(registration.status).toBe(201);
  expect(registration.body.user).not.toHaveProperty('password');
  expect(JSON.stringify(registration.body)).not.toContain(password);
  expect(registration.body.accessToken).toEqual(expect.any(String));

  const storedUser = await prisma.user.findUnique({
    where: { username: data.username },
  });
  expect(storedUser.password).toMatch(/^scrypt\$[^$]+\$[^$]+$/);
  expect(storedUser.password).not.toBe(password);

  const login = await request(app)
    .post('/auth/login')
    .send({ identificador: data.correo, password });

  expect(login.status).toBe(200);
  expect(login.body.user).not.toHaveProperty('password');
  expect(JSON.stringify(login.body)).not.toContain(password);

  const profile = await request(app)
    .get('/users/me')
    .set('Authorization', `Bearer ${login.body.accessToken}`);

  expect(profile.status).toBe(200);
  expect(profile.body.user.id_user).toBe(registration.body.user.id_user);
  expect(profile.body.user).not.toHaveProperty('password');

  const invalidPassword = await request(app)
    .post('/auth/login')
    .send({ identificador: data.correo, password: 'incorrect-password' });
  const unknownUser = await request(app)
    .post('/auth/login')
    .send({ identificador: `${userPrefix}missing@anahuac.mx`, password });

  expect(invalidPassword.status).toBe(401);
  expect(invalidPassword.body).toEqual(unknownUser.body);
  expect(invalidPassword.body.error.code).toBe('INVALID_CREDENTIALS');
});

test.each([
  ['non-institutional email', { correo: 'invalid@example.com' }],
  ['short password', { password: 'short' }],
  ['invalid username', { username: 'invalid username' }],
])('registration rejects %s without creating a user', async (_caseName, overrides) => {
  const data = { ...registrationData('invalid'), ...overrides };
  const response = await request(app).post('/auth/register').send(data);

  expect(response.status).toBe(400);
  expect(response.body.error.code).toBe('VALIDATION_ERROR');
  await expect(
    prisma.user.findUnique({ where: { username: `${userPrefix}invalid` } }),
  ).resolves.toBeNull();
});

test('profile routes reject requests without valid authentication', async () => {
  const unauthenticatedGet = await request(app).get('/users/me');
  const unauthenticatedPatch = await request(app).patch('/users/me').send({
    nombre: 'Unauthorized',
  });
  const invalidTokenGet = await request(app)
    .get('/users/me')
    .set('Authorization', 'Bearer invalid.token');

  expect(unauthenticatedGet.status).toBe(401);
  expect(unauthenticatedPatch.status).toBe(401);
  expect(invalidTokenGet.status).toBe(401);
  expect(unauthenticatedGet.body.error.code).toBe('UNAUTHORIZED');
  expect(invalidTokenGet.body.error.code).toBe('UNAUTHORIZED');
});
