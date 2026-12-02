import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import prisma from '../../db.js';
import { AppError } from '../../shared/app-error.js';
import { createAccessToken } from '../../shared/auth.js';

const userFields = {
  id_user: true,
  nombre: true,
  apellidos: true,
  username: true,
  correo: true,
  celular: true,
  id_carrera: true,
  carrera: { select: { nombre: true } },
  createdAt: true,
} as const;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  return `scrypt$${salt.toString('base64url')}$${key.toString('base64url')}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [algorithm, saltString, keyString, extra] = storedHash.split('$');
  if (algorithm !== 'scrypt' || !saltString || !keyString || extra !== undefined) {
    return false;
  }

  const salt = Buffer.from(saltString, 'base64url');
  const expectedKey = Buffer.from(keyString, 'base64url');
  if (salt.length !== 16 || expectedKey.length !== 64) return false;

  const actualKey = await deriveKey(password, salt);
  return timingSafeEqual(actualKey, expectedKey);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export type RegisterInput = Record<string, unknown>;

function requiredString(value: unknown, field: string, maxLength: number): string {
  if (typeof value !== 'string' || value.trim().length === 0 || value.trim().length > maxLength) {
    throw new AppError(`El campo ${field} es obligatorio o tiene una longitud inválida.`, 400, 'VALIDATION_ERROR');
  }
  return value.trim();
}

export async function register(input: RegisterInput) {
  const nombre = requiredString(input.nombre, 'nombre', 45);
  const apellidos = requiredString(input.apellidos, 'apellidos', 45);
  const username = requiredString(input.username, 'username', 45).toLowerCase();
  const correo = normalizeEmail(requiredString(input.correo, 'correo', 255));
  const celular = requiredString(input.celular, 'celular', 15);
  const carreraNombre = requiredString(input.carrera, 'carrera', 150);
  const password = input.password;

  if (!/^[a-z0-9._]{3,45}$/.test(username)) {
    throw new AppError('El usuario debe tener entre 3 y 45 caracteres alfanuméricos, puntos o guiones bajos.', 400, 'VALIDATION_ERROR');
  }
  if (!/^[^\s@]+@anahuac\.mx$/i.test(correo)) {
    throw new AppError('Debes usar tu correo institucional @anahuac.mx.', 400, 'VALIDATION_ERROR');
  }
  if (!/^\d{10,15}$/.test(celular)) {
    throw new AppError('El celular debe contener entre 10 y 15 dígitos.', 400, 'VALIDATION_ERROR');
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 128) {
    throw new AppError('La contraseña debe tener entre 6 y 128 caracteres.', 400, 'VALIDATION_ERROR');
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.$transaction(async (transaction) => {
    const carrera = await transaction.carrera.upsert({
      where: { nombre: carreraNombre },
      create: { nombre: carreraNombre },
      update: {},
    });

    return transaction.user.create({
      data: {
        nombre,
        apellidos,
        username,
        correo,
        password: passwordHash,
        celular,
        id_carrera: carrera.id_carrera,
      },
      select: userFields,
    });
  });

  return { user, accessToken: await createAccessToken(user.id_user) };
}

export async function login(identifierValue: unknown, passwordValue: unknown) {
  const identifier = requiredString(identifierValue, 'identificador', 255).toLowerCase();
  if (typeof passwordValue !== 'string' || passwordValue.length === 0) {
    throw new AppError('La contraseña es obligatoria.', 400, 'VALIDATION_ERROR');
  }

  const user = await prisma.user.findFirst({
    where: identifier.includes('@') ? { correo: identifier } : { username: identifier },
    select: { ...userFields, password: true },
  });

  if (!user || !(await verifyPassword(passwordValue, user.password))) {
    throw new AppError('Usuario/correo o contraseña incorrectos.', 401, 'INVALID_CREDENTIALS');
  }

  const safeUser = {
    id_user: user.id_user,
    nombre: user.nombre,
    apellidos: user.apellidos,
    username: user.username,
    correo: user.correo,
    celular: user.celular,
    id_carrera: user.id_carrera,
    carrera: user.carrera,
    createdAt: user.createdAt,
  };
  return { user: safeUser, accessToken: await createAccessToken(user.id_user) };
}
