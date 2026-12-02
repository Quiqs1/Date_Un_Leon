import type { Request, Response } from 'express';
import { AppError } from '../../shared/app-error.js';
import * as authService from './auth.service.js';

export async function register(req: Request, res: Response): Promise<void> {
  if (typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
    throw new AppError('El cuerpo de la solicitud debe ser un objeto JSON.', 400, 'VALIDATION_ERROR');
  }
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body?.identificador, req.body?.password);
  res.json(result);
}
