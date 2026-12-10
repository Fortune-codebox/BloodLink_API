import { Router } from 'express';
import {
  createAdmin,
  getAdmin,
  updateAdmin,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

/**
 * @swagger
 * /admins:
 *   post:
 *     summary: Create an admin profile for the authenticated user
 *     tags: [Admins]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Admin profile created
 *       400:
 *         description: Validation error or profile already exists
 *       401:
 *         description: Unauthorized
 */
router.post('/', protect, createAdmin);

/**
 * @swagger
 * /admins/me:
 *   get:
 *     summary: Get the authenticated user's admin profile
 *     tags: [Admins]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin profile returned
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Admin profile not found
 */
router.get('/me', protect, getAdmin);

/**
 * @swagger
 * /admins/me:
 *   patch:
 *     summary: Update the authenticated user's admin profile
 *     tags: [Admins]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Admin profile updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Admin profile not found
 */
router.patch('/me', protect, updateAdmin);

export default router;