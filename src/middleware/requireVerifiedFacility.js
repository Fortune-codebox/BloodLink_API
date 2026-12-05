import { Facility, FacilityStaff } from '../models/index.js';

export const requireVerifiedFacility = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required',
      });
    }

    const staffProfile = await FacilityStaff.findOne({
      where: { userId: req.user.id },
    });

    if (!staffProfile) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied: user is not registered as facility staff',
      });
    }

    const requestedFacilityId = req.params.facilityId || req.params.id || req.body?.facilityId;
    if (requestedFacilityId && requestedFacilityId !== staffProfile.facilityId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied: staff member does not belong to this facility',
      });
    }

    const facility = await Facility.findByPk(staffProfile.facilityId);

    if (!facility) {
      return res.status(404).json({
        status: 'error',
        message: 'Facility not found',
      });
    }

    if (facility.verificationStatus !== 'verified') {
      return res.status(403).json({
        status: 'error',
        message: `Facility verification required. Current status: ${facility.verificationStatus}`,
      });
    }

    req.facilityStaff = staffProfile;
    req.facility = facility;
    next();
  } catch (error) {
    next(error);
  }
};

export default requireVerifiedFacility;