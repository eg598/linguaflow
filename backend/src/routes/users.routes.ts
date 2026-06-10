import { Router } from 'express';
import * as usersController from '../controllers/users.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/profile', usersController.getProfile);
router.put('/profile', usersController.updateProfile);

export default router;
