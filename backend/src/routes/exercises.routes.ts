import { Router } from 'express';
import * as exercisesController from '../controllers/exercises.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/lessons', exercisesController.getLessons);
router.get('/lessons/:id', exercisesController.getLessonById);
router.get('/', exercisesController.getExercises);
router.post('/submit', authenticate, exercisesController.submitExercise);

export default router;
