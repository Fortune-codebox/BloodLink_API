import { Router } from 'express';
import {
  registerFacility,
  getFacilityById,
  verifyFacility,
  addFacilityStaff,
  updateFacilityStaff,
 listFacilityStaff ,
 removeFacilityStaff
} from '../controllers/facilityController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { requireVerifiedFacility } from '../middleware/requireVerifiedFacility.js';

const router = Router();

router.post('/register', protect, registerFacility);
router.get('/:id', protect, getFacilityById);
router.patch('/:id/verify', protect, authorize('admin'), verifyFacility);
router.post('/:id/staff', protect, requireVerifiedFacility, addFacilityStaff);
router.get('/:id/staff', protect, requireVerifiedFacility, listFacilityStaff);
router.patch('/:id/staff/:staffId', protect, requireVerifiedFacility, updateFacilityStaff);
router.delete('/:id/staff/:staffId', protect, requireVerifiedFacility, removeFacilityStaff);

export default router;