import { Router } from 'express';
import { requireAuth } from '../../shared/auth.js';
import * as matchesController from './matches.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/', matchesController.list);
router.post('/like/:userId', matchesController.like);

export default router;