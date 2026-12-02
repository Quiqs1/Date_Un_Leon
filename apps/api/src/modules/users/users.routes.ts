import { Router } from 'express';
import { requireAuth } from '../../shared/auth.js';
import * as usersController from './users.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/me', usersController.getProfile);
router.patch('/me', usersController.updateProfile);

export default router;
