import { Router } from 'express';
import * as testsController from '../controllers/tests.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);
router.get('/placement', testsController.getPlacementQuestions);
router.post('/placement/submit', testsController.submitPlacementTest);
router.get('/results', testsController.getTestResults);

export default router;
