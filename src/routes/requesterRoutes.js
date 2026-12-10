import { Router } from 'express';
import {
  createRequester,
  getRequester,
  updateRequester,
} from '../controllers/requesterController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

/**
 * @swagger
 * /requesters:
 *   post:
 *     summary: Create a family requester profile for the authenticated user
 *     tags: [Requesters]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientReference:
 *                 type: string
 *               userId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Requester profile created
 *       400:
 *         description: Validation error or profile already exists
 *       401:
 *         description: Unauthorized
 */
router.post('/', protect, createRequester);

/**
 * @swagger
 * /requesters/me:
 *   get:
 *     summary: Get the authenticated user's family requester profile
 *     tags: [Requesters]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Requester profile returned
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Requester profile not found
 */
router.get('/me', protect, getRequester);

/**
 * @swagger
 * /requesters/me:
 *   patch:
 *     summary: Update the authenticated user's family requester profile
 *     tags: [Requesters]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               patientReference:
 *                 type: string
 *               userId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       200:
 *         description: Requester profile updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Requester profile not found
 */
router.patch('/me', protect, updateRequester);

export default router;