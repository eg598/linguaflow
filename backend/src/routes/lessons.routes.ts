import { Router } from 'express';
import * as lessonsController from '../controllers/lessons.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuthenticate, lessonsController.getLessons);
router.get('/:id', optionalAuthenticate, lessonsController.getLessonById);
router.get('/:id/progress', authenticate, lessonsController.getLessonProgress);
router.post('/:id/answer', authenticate, lessonsController.submitAnswer);
router.delete('/:id/progress', authenticate, lessonsController.resetProgress);

export default router;
