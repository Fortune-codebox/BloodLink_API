import {
  registerFacility as registerFacilityService,
  getFacilityById as getFacilityByIdService,
  verifyFacility as verifyFacilityService,
  addFacilityStaff as addFacilityStaffService,
  listFacilityStaff as listFacilityStaffService,
  updateFacilityStaffPosition as updateFacilityStaffPositionService,
  removeFacilityStaff as removeFacilityStaffService
} from '../services/facilityVerificationService.js';

export const registerFacility = async (req, res, next) => {
  try {
    const { name, licenceNumber, officialContact, address, location, type, position } = req.body;

    const result = await registerFacilityService({
      name,
      licenceNumber,
      officialContact,
      address,
      location,
      type,
      userId: req.user?.id || null,
      position,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Facility registered and pending admin verification',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getFacilityById = async (req, res, next) => {
  try {
    const facility = await getFacilityByIdService(req.params.id);

    return res.status(200).json({
      status: 'success',
      data: facility,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyFacility = async (req, res, next) => {
  try {
    const status = req.body?.status;
    const facility = await verifyFacilityService(req.params.id, status);

    return res.status(200).json({
      status: 'success',
      message: `Facility status updated to ${facility.verificationStatus}`,
      data: facility,
    });
  } catch (error) {
    next(error);
  }
};
export const addFacilityStaff = async (req, res, next) => {
  try {
    const staff = await addFacilityStaffService({
      facilityId: req.params.id,
      userId: req.body?.userId,
      email: req.body?.email,
      position: req.body?.position,
    });

    return res.status(201).json({
      status: 'success',
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};
export const listFacilityStaff = async (req, res, next) => {
  try {
    const staff = await listFacilityStaffService(req.params.id);

    return res.status(200).json({
      status: 'success',
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};
export const updateFacilityStaff = async (req, res, next) => {
  try {
    const staff = await updateFacilityStaffPositionService(
      req.params.id,
      req.params.staffId,
      req.body?.position
    );

    return res.status(200).json({
      status: 'success',
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};
export const removeFacilityStaff = async (req, res, next) => {
  try {
    const result = await removeFacilityStaffService(
      req.params.id,
      req.params.staffId
    );

    return res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};