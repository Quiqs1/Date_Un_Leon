import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { AppError } from './app-error.js';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres.');
  }
  return new TextEncoder().encode(secret);
}

export function validateAuthConfig(): void {
  getSecret();
}

function signTokenPart(value: string): string {
  return Buffer.from(value).toString('base64url');
}

function createSignature(input: string): string {
  return createHmac('sha256', getSecret()).update(input).digest('base64url');
}

export async function createAccessToken(userId: number): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = signTokenPart(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = signTokenPart(
    JSON.stringify({ sub: String(userId), iat: now, exp: now + 3600 }),
  );
  const unsignedToken = `${header}.${payload}`;
  return `${unsignedToken}.${createSignature(unsignedToken)}`;
}

function verifyAccessToken(token: string): number {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Malformed token.');

  const [headerPart, payloadPart, signature] = parts;
  const unsignedToken = `${headerPart}.${payloadPart}`;
  const expectedSignature = createSignature(unsignedToken);
  const receivedBytes = Buffer.from(signature);
  const expectedBytes = Buffer.from(expectedSignature);
  if (
    receivedBytes.length !== expectedBytes.length ||
    !timingSafeEqual(receivedBytes, expectedBytes)
  ) {
    throw new Error('Invalid token signature.');
  }

  const header: unknown = JSON.parse(Buffer.from(headerPart, 'base64url').toString());
  const payload: unknown = JSON.parse(Buffer.from(payloadPart, 'base64url').toString());
  if (
    typeof header !== 'object' ||
    header === null ||
    !('alg' in header) ||
    header.alg !== 'HS256' ||
    !('typ' in header) ||
    header.typ !== 'JWT' ||
    typeof payload !== 'object' ||
    payload === null ||
    !('sub' in payload) ||
    typeof payload.sub !== 'string' ||
    !('exp' in payload) ||
    typeof payload.exp !== 'number' ||
    payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw new Error('Invalid token claims.');
  }

  const userId = Number(payload.sub);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new Error('Invalid token subject.');
  }
  return userId;
}

export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const authorization = req.header('authorization');
  const match = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) {
    next(new AppError('Debes iniciar sesión para continuar.', 401, 'UNAUTHORIZED'));
    return;
  }

  try {
    req.userId = verifyAccessToken(match[1]);
    next();
  } catch {
    next(new AppError('La sesión no es válida o expiró.', 401, 'UNAUTHORIZED'));
  }
}
