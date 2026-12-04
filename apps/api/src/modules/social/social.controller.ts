import type { Request, Response } from 'express';
import { AppError } from '../../shared/app-error.js';
import type { AuthenticatedRequest } from '../../shared/auth.js';
import * as social from './social.service.js';

function getUserId(req: AuthenticatedRequest): number {
  if (!req.userId) throw new AppError('Debes iniciar sesión para continuar.', 401, 'UNAUTHORIZED');
  return req.userId;
}

function intParam(req: Request, name: string): number {
  const value = Number(req.params[name]);
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new AppError(`El parámetro ${name} no es válido.`, 400, 'VALIDATION_ERROR');
  }
  return value;
}

export async function discover(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json({ users: await social.discover(getUserId(req)) });
}

export async function like(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json(await social.like(getUserId(req), intParam(req, 'userId')));
}

export async function listMatches(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json({ matches: await social.listMatches(getUserId(req)) });
}

export async function getConversation(req: AuthenticatedRequest, res: Response): Promise<void> {
  const raw = Number(req.query.after ?? 0);
  const after = Number.isSafeInteger(raw) && raw > 0 ? raw : 0;
  res.json(await social.getConversation(intParam(req, 'matchId'), getUserId(req), after));
}

export async function sendMessage(req: AuthenticatedRequest, res: Response): Promise<void> {
  const body: unknown = req.body;
  const contenido = typeof body === 'object' && body !== null && 'contenido' in body ? body.contenido : undefined;
  const message = await social.sendMessage(intParam(req, 'matchId'), getUserId(req), contenido);
  res.status(201).json({ message });
}
