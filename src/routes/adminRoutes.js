import { Router } from 'express';
import {
  createAdmin,
  getAdmin,
  updateAdmin,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', protect, createAdmin);
router.get('/me', protect, getAdmin);
router.patch('/me', protect, updateAdmin);

export default router;