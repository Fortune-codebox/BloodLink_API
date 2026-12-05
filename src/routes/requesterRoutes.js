import { Router } from 'express';
import {
  createRequester,
  getRequester,
  updateRequester,
} from '../controllers/requesterController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, createRequester);
router.get('/me', protect, getRequester);
router.patch('/me', protect, updateRequester);

export default router;