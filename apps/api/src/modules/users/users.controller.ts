import type { Response } from 'express';
import * as usersService from './users.service.js';
import { AppError } from '../../shared/app-error.js';
import type { AuthenticatedRequest } from '../../shared/auth.js';

function getUserId(req: AuthenticatedRequest): number {
  if (!req.userId) throw new AppError('Debes iniciar sesión para continuar.', 401, 'UNAUTHORIZED');
  return req.userId;
}

export async function getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json({ user: await usersService.getProfile(getUserId(req)) });
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json({ user: await usersService.updateProfile(getUserId(req), req.body) });
}
export async function listDiscover(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json({ users: await usersService.listDiscoverUsers(getUserId(req)) });
}
export async function updatePhoto(req: AuthenticatedRequest, res: Response): Promise<void> {
  res.json(await usersService.updatePhoto(getUserId(req), req.body?.foto));
}