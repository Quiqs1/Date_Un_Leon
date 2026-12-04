import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../shared/auth.js';
import * as controller from './social.controller.js';

const router = Router();

// El chat consulta mensajes nuevos cada pocos segundos, así que este grupo
// tiene un límite más alto que el global.
router.use(
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 1000, standardHeaders: 'draft-8', legacyHeaders: false }),
);
router.use(requireAuth);
router.get('/discover', controller.discover);
router.post('/likes/:userId', controller.like);
router.get('/matches', controller.listMatches);
router.get('/matches/:matchId/messages', controller.getConversation);
router.post('/matches/:matchId/messages', controller.sendMessage);

export default router;
