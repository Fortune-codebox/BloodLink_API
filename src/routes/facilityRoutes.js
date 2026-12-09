import { Router } from 'express';
import {
  registerFacility,
  getFacilityById,
  verifyFacility,
  addFacilityStaff,
  updateFacilityStaff,
  listFacilityStaff,
  removeFacilityStaff,
} from '../controllers/facilityController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { requireVerifiedFacility } from '../middleware/requireVerifiedFacility.js';

const router = Router();

/**
 * @swagger
 * /facilities/register:
 *   post:
 *     summary: Register a new facility with pending verification status
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *               licenceNumber:
 *                 type: string
 *               officialContact:
 *                 type: string
 *               address:
 *                 type: string
 *               location:
 *                 type: string
 *               type:
 *                 type: string
 *               position:
 *                 type: string
 *     responses:
 *       201:
 *         description: Facility registered and pending admin verification
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/register', protect, registerFacility);

/**
 * @swagger
 * /facilities/{id}:
 *   get:
 *     summary: Get facility details by ID
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Facility details returned
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden access to facility
 *       404:
 *         description: Facility not found
 */
router.get('/:id', protect, getFacilityById);

/**
 * @swagger
 * /facilities/{id}/verify:
 *   patch:
 *     summary: Update facility verification status (admin only)
 *     tags: [Facilities]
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
 *                 enum: [pending, verified, rejected, suspended]
 *     responses:
 *       200:
 *         description: Facility verification status updated
 *       400:
 *         description: Invalid status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin role required
 *       404:
 *         description: Facility not found
 */
router.patch('/:id/verify', protect, authorize('admin'), verifyFacility);

/**
 * @swagger
 * /facilities/{id}/staff:
 *   post:
 *     summary: Link a staff member to a verified facility
 *     tags: [Facility Staff]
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
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *               email:
 *                 type: string
 *                 format: email
 *               position:
 *                 type: string
 *     responses:
 *       201:
 *         description: Staff member linked to facility
 *       400:
 *         description: Validation error or duplicate staff assignment
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Verified facility staff required
 *       404:
 *         description: Facility or user not found
 */
router.post('/:id/staff', protect, requireVerifiedFacility, addFacilityStaff);

/**
 * @swagger
 * /facilities/{id}/staff:
 *   get:
 *     summary: List staff linked to a verified facility
 *     tags: [Facility Staff]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of facility staff members
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Verified facility staff required
 *       404:
 *         description: Facility not found
 */
router.get('/:id/staff', protect, requireVerifiedFacility, listFacilityStaff);

/**
 * @swagger
 * /facilities/{id}/staff/{staffId}:
 *   patch:
 *     summary: Update a staff member's position on a verified facility
 *     tags: [Facility Staff]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: staffId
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
 *             required: [position]
 *             properties:
 *               position:
 *                 type: string
 *     responses:
 *       200:
 *         description: Staff member updated
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Verified facility staff required
 *       404:
 *         description: Facility or staff member not found
 */
router.patch('/:id/staff/:staffId', protect, requireVerifiedFacility, updateFacilityStaff);

/**
 * @swagger
 * /facilities/{id}/staff/{staffId}:
 *   delete:
 *     summary: Remove a staff member from a verified facility
 *     tags: [Facility Staff]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: staffId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Staff member removed
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Verified facility staff required
 *       404:
 *         description: Facility or staff member not found
 */
router.delete('/:id/staff/:staffId', protect, requireVerifiedFacility, removeFacilityStaff);

export default router;