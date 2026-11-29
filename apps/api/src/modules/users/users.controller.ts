import type { Request, Response } from 'express';
import * as usersService from './users.service.js';
import { AppError } from '../../shared/app-error.js';

function getUserId(req: Request): number {
  if (!req.userId) throw new AppError('Debes iniciar sesión para continuar.', 401, 'UNAUTHORIZED');
  return req.userId;
}

export async function getProfile(req: Request, res: Response): Promise<void> {
  res.json({ user: await usersService.getProfile(getUserId(req)) });
}

export async function updateProfile(req: Request, res: Response): Promise<void> {
  res.json({ user: await usersService.updateProfile(getUserId(req), req.body) });
}
