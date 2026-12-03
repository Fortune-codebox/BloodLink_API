import express from 'express';
import { body } from 'express-validator';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { createDonorProfile, updateDonorProfile } from '../controllers/donorController.js';

const router = express.Router();


// 18+ age rule (Nigeria blood donation minimum)
const isAtLeast18 = (value) => {
  const dob = new Date(value);
  const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25); // yearly conversion
  return age >= 18;
};

// 65 is the upper bound for donor eligibility
const isAtMost65 = (value) => {
  const dob = new Date(value);
  const age = (Date.now() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365.25); // yearly conversion
  return age <= 65;
};

//Read up on all validators: https://github.com/validatorjs/validator.js
export const createDonorProfileValidation = [
  body('bloodGroupId')
    .optional()
    .isUUID()
    .withMessage('bloodGroupId must be a valid UUID'),

  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('dateOfBirth must be a valid date (YYYY-MM-DD)')
    .custom(isAtLeast18)
    .withMessage('Donor must be at least 18 years old')
    .custom(isAtMost65)
    .withMessage('Donor must be 65 years or younger'),

  body('sex')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('sex must be one of: male, female, other'),

  body('location')
    .optional()
    .isObject()
    .withMessage('location must be an object (e.g. { area, city, state })'),

  body('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('lat must be a number between -90 and 90')
    .custom((lat, { req }) => {
      if (req.body.lng === undefined) {
        throw new Error('lng is required when lat is provided');
      }
      return true;
    }),

  body('lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('lng must be a number between -180 and 180')
    .custom((lng, { req }) => {
      if (req.body.lat === undefined) {
        throw new Error('lat is required when lng is provided');
      }
      return true;
    }),

  body('radiusKm')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('radiusKm must be an integer between 1 and 100'),

  body('available')
    .optional()
    .isBoolean()
    .withMessage('available must be a boolean'),
];

export const updateDonorProfileValidation = [
  body('bloodGroupId')
    .optional()
    .isUUID()
    .withMessage('bloodGroupId must be a valid UUID'),

  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('dateOfBirth must be a valid date (YYYY-MM-DD)')
    .custom(isAtLeast18)
    .withMessage('Donor must be at least 18 years old')
    .custom(isAtMost65)
    .withMessage('Donor must be 65 years or younger'),

  body('sex')
    .optional()
    .isIn(['male', 'female', 'other'])
    .withMessage('sex must be one of: male, female, other'),

  body('location')
    .optional()
    .isObject()
    .withMessage('location must be an object'),

  body('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('lat must be a number between -90 and 90'),

  body('lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('lng must be a number between -180 and 180'),

  body('radiusKm')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('radiusKm must be an integer between 1 and 100'),

  body('available')
    .optional()
    .isBoolean()
    .withMessage('available must be a boolean'),

  // Prevent donors from spoofing system-managed fields
  body('bloodGroupVerified')
    .not()
    .exists()
    .withMessage('bloodGroupVerified cannot be set by the donor'),
  body('bloodGroupVerifiedAt')
    .not()
    .exists()
    .withMessage('bloodGroupVerifiedAt cannot be set by the donor'),
  body('status')
    .not()
    .exists()
    .withMessage('status cannot be set by the donor'),
  body('totalDonations')
    .not()
    .exists()
    .withMessage('totalDonations cannot be set by the donor'),
  body('nextEligibleDate')
    .not()
    .exists()
    .withMessage('nextEligibleDate cannot be set by the donor'),
  body('userId')
    .not()
    .exists()
    .withMessage('userId is taken from the authenticated user'),
];

/**
 * @swagger
 * /donors/profile:
 *   post:
 *     summary: Create donor profile (authenticated)
 *     tags: [Donors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bloodGroupId:
 *                 type: string
 *                 format: uuid
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               sex:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Donor's sex
 *               location:
 *                 type: object
 *                 description: Human-readable address for display. Coordinates must be sent separately in lat/lng.
 *                 example:
 *                   area: Lekki
 *                   city: Lagos
 *                   state: Lagos
 *                 additionalProperties: true
 *               lat:
 *                 type: number
 *                 format: float
 *                 minimum: -90
 *                 maximum: 90
 *                 description: Latitude. Must be sent together with `lng`.
 *               lng:
 *                 type: number
 *                 format: float
 *                 minimum: -180
 *                 maximum: 180
 *                 description: Longitude. Must be sent together with `lat`.
 *               radiusKm:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *                 default: 15
 *                 description: Notification radius in kilometres.
 *               available:
 *                 type: boolean
 *                 default: true
 *                 description: Whether the donor is available to receive blood request alerts.
 *     responses:
 *       201:
 *         description: Donor profile created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized — missing or invalid JWT
 *       409:
 *         description: Donor profile already exists for this user
 */
router.post('/profile', protect, createDonorProfileValidation, createDonorProfile);


/**
 * @swagger
 * /donors/profile:
 *   patch:
 *     summary: Update the authenticated donor's profile
 *     description: |
 *       Partially updates the donor's own profile. Only fields present in the body are updated.
 *       The profile is resolved from the JWT (userId) — no ID is required in the URL or body.
 *       If `bloodGroupId` is changed, `bloodGroupVerified` is automatically reset to `false`
 *       and must be re-verified by a lab result on the next donation.
 *     tags: [Donors]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bloodGroupId:
 *                 type: string
 *                 format: uuid
 *                 description: New blood group UUID. Changing it resets bloodGroupVerified.
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *                 description: Must be a valid date (YYYY-MM-DD). Donor must be 18–65 years old.
 *               sex:
 *                 type: string
 *                 enum: [male, female, other]
 *                 description: Donor's sex
 *               location:
 *                 type: object
 *                 description: Human-readable address for display. Coordinates must be sent separately in lat/lng.
 *               lat:
 *                 type: number
 *                 format: float
 *                 minimum: -90
 *                 maximum: 90
 *                 description: Latitude. Must be sent together with `lng`.
 *               lng:
 *                 type: number
 *                 format: float
 *                 minimum: -180
 *                 maximum: 180
 *                 description: Longitude. Must be sent together with `lat`.
 *               radiusKm:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 100
 *                 description: Notification radius in kilometres.
 *               available:
 *                 type: boolean
 *                 description: Whether the donor is available to receive blood request alerts.
 *     responses:
 *       200:
 *         description: Donor profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     profile:
 *                       $ref: '#/components/schemas/DonorProfile'
 *       400:
 *         description: Validation error (invalid field, invalid age, invalid blood group)
 *       401:
 *         description: Unauthorized — missing or invalid JWT
 *       404:
 *         description: Donor profile not found — create one first with POST /donors/profile
 */
router.patch('/profile', protect, updateDonorProfileValidation, updateDonorProfile);



export default router;