import express from 'express';
import { body, param, query } from 'express-validator';
import {
  createRequest,
  getRequests,
  respondToRequest,
} from '../controllers/request.controller.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireVerifiedFacility } from '../middleware/requireVerifiedFacility.js';

const router = express.Router();

const createRequestValidation = [
  body('bloodGroupId').isUUID().withMessage('Valid bloodGroupId UUID is required'),
  body('unitsNeeded')
    .isInt({ min: 1 })
    .withMessage('unitsNeeded must be an integer of at least 1'),
  body('urgency')
    .isIn(['routine', 'urgent', 'critical'])
    .withMessage('urgency must be routine, urgent, or critical'),
  body('deadline')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('deadline must be a valid ISO-8601 date'),
  body('patientReference')
    .optional({ nullable: true })
    .isString()
    .trim()
    .isLength({ max: 255 }),
];

const listRequestsValidation = [
  query('status')
    .optional()
    .isIn(['pending_confirmation', 'open', 'fulfilled', 'expired', 'cancelled']),
  query('urgency').optional().isIn(['routine', 'urgent', 'critical']),
  query('bloodGroupId').optional().isUUID(),
  query('facilityId').optional().isUUID(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
];

const respondValidation = [
  param('id').isUUID().withMessage('Valid request id UUID is required'),
  body('status')
    .isIn(['accepted', 'declined'])
    .withMessage("status must be 'accepted' or 'declined'"),
];

/**
 * @swagger
 * /requests:
 *   post:
 *     summary: Create a blood request (verified facility only) and trigger Batch 1 matching
 *     tags: [Requests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [bloodGroupId, unitsNeeded, urgency]
 *             properties:
 *               bloodGroupId:
 *                 type: string
 *                 format: uuid
 *               unitsNeeded:
 *                 type: integer
 *                 minimum: 1
 *               urgency:
 *                 type: string
 *                 enum: [routine, urgent, critical]
 *               deadline:
 *                 type: string
 *                 format: date-time
 *               patientReference:
 *                 type: string
 *     responses:
 *       201:
 *         description: Blood request created and Batch 1 matching executed
 */
router.post('/', protect, requireVerifiedFacility, createRequestValidation, createRequest);

/**
 * @swagger
 * /requests:
 *   get:
 *     summary: List blood requests
 *     tags: [Requests]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Paginated list of blood requests
 */
router.get('/', protect, listRequestsValidation, getRequests);

/**
 * @swagger
 * /requests/{id}/respond:
 *   post:
 *     summary: Donor accepts or declines a blood request
 *     tags: [Requests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [accepted, declined]
 *     responses:
 *       200:
 *         description: Response recorded
 */
router.post('/:id/respond', protect, respondValidation, respondToRequest);

export default router;

