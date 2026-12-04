import type { Response } from 'express';
import * as matchesService from './matches.service.js';
import { AppError } from '../../shared/app-error.js';
import type { AuthenticatedRequest } from '../../shared/auth.js';

function getUserId(req: AuthenticatedRequest): number {
  if (!req.userId) throw new AppError('Debes iniciar sesión para continuar.', 401, 'UNAUTHORIZED');
  return req.userId;
}

export async function like(req: AuthenticatedRequest, res: Response): Promise<void> {
  const targetId = Number(String(req.params.userId));
  res.json(await matchesService.likeUser(getUserId(req), targetId));
}

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json({ matches: await matchesService.listMatches(getUserId(req)) });
}