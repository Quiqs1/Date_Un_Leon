import { Router } from 'express';
import { requireAuth } from '../../shared/auth.js';
import * as usersController from './users.controller.js';

const router = Router();

router.use(requireAuth);
router.get('/discover', usersController.listDiscover);
router.get('/me', usersController.getProfile);
router.patch('/me', usersController.updateProfile);
router.put('/me/photo', usersController.updatePhoto);

export default router;