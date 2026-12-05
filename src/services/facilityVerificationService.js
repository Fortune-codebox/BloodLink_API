import { Facility, FacilityStaff, User } from '../models/index.js';

const ALLOWED_FACILITY_TYPES = [
  'hospital',
  'blood_bank',
  'maternity',
  'sickle_cell_clinic',
  'other',
];

const VALID_VERIFICATION_STATUSES = ['verified', 'rejected', 'suspended'];

export const registerFacility = async ({
  name,
  licenceNumber,
  officialContact,
  address,
  location = null,
  type,
  userId = null,
  position = 'Facility Admin',
}) => {
  if (!name || !licenceNumber || !officialContact || !address || !type) {
    const err = new Error('name, licenceNumber, officialContact, address, and type are required');
    err.statusCode = 400;
    throw err;
  }

  if (!ALLOWED_FACILITY_TYPES.includes(type)) {
    const err = new Error(
      `Invalid facility type. Must be one of: ${ALLOWED_FACILITY_TYPES.join(', ')}`
    );
    err.statusCode = 400;
    throw err;
  }

  const existingLicence = await Facility.findOne({ where: { licenceNumber } });
  if (existingLicence) {
    const err = new Error('A facility with this licenceNumber is already registered');
    err.statusCode = 409;
    throw err;
  }

  if (userId) {
    const existingStaff = await FacilityStaff.findOne({ where: { userId } });
    if (existingStaff) {
      const err = new Error('User is already linked to a facility');
      err.statusCode = 409;
      throw err;
    }
  }

  const facility = await Facility.create({
    name,
    licenceNumber,
    officialContact,
    address,
    location,
    type,
    verificationStatus: 'pending',
    verifiedAt: null,
  });

  let staffRecord = null;
  if (userId) {
    staffRecord = await FacilityStaff.create({
      userId,
      facilityId: facility.id,
      position,
    });
  }

  return { facility, staffRecord };
};

export const getFacilityById = async (facilityId) => {
  const facility = await Facility.findByPk(facilityId, {
    include: [
      {
        model: FacilityStaff,
        as: 'staff',
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'fullname', 'username', 'email', 'role', 'isActive'],
          },
        ],
      },
    ],
  });

  if (!facility) {
    const err = new Error('Facility not found');
    err.statusCode = 404;
    throw err;
  }

  return facility;
};

export const verifyFacility = async (facilityId, status = 'verified') => {
  if (!VALID_VERIFICATION_STATUSES.includes(status)) {
    const err = new Error(
      `Invalid status. Must be one of: ${VALID_VERIFICATION_STATUSES.join(', ')}`
    );
    err.statusCode = 400;
    throw err;
  }

  const facility = await Facility.findByPk(facilityId);
  if (!facility) {
    const err = new Error('Facility not found');
    err.statusCode = 404;
    throw err;
  }

  facility.verificationStatus = status;
  facility.verifiedAt = status === 'verified' ? new Date() : null;
  await facility.save();

  return facility;
};

 export const addFacilityStaff = async ({
  facilityId,
  userId,
  email,
  position = 'Staff',
}) => {
  if (!facilityId || (!userId && !email)) {
    const err = new Error('facilityId and either userId or email are required');
    err.statusCode = 400;
    throw err;
  }

  const facility = await Facility.findByPk(facilityId);
  if (!facility) {
    const err = new Error('Facility not found');
    err.statusCode = 404;
    throw err;
  }

  if (facility.verificationStatus !== 'verified') {
    const err = new Error('Staff can only be added to a verified facility');
    err.statusCode = 403;
    throw err;
  }

  const targetUser = userId
    ? await User.findByPk(userId)
    : await User.findOne({ where: { email } });

  if (!targetUser) {
    const err = new Error('Target user not found');
    err.statusCode = 404;
    throw err;
  }

  const existingStaff = await FacilityStaff.findOne({
    where: { userId: targetUser.id },
  });
  if (existingStaff) {
    const err = new Error('User is already linked to a facility');
    err.statusCode = 409;
    throw err;
  }

  return FacilityStaff.create({
    userId: targetUser.id,
    facilityId: facility.id,
    position,
  });
}
export const listFacilityStaff = async (facilityId) => {
  const facility = await Facility.findByPk(facilityId);
  if (!facility) {
    const err = new Error('Facility not found');
    err.statusCode = 404;
    throw err;
  }

  return FacilityStaff.findAll({
    where: { facilityId },
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'fullname', 'username', 'email', 'role', 'isActive'],
      },
    ],
  });
};
export const updateFacilityStaffPosition = async (facilityId, staffId, position) => {
  if (!position || typeof position !== 'string' || !position.trim()) {
    const err = new Error('Valid position is required');
    err.statusCode = 400;
    throw err;
  }

  const staffRecord = await FacilityStaff.findOne({
    where: { id: staffId, facilityId },
  });
  if (!staffRecord) {
    const err = new Error('Facility staff record not found');
    err.statusCode = 404;
    throw err;
  }

  staffRecord.position = position.trim();
  await staffRecord.save();
  return staffRecord;
};
export const removeFacilityStaff = async (facilityId, staffId) => {
  const staffRecord = await FacilityStaff.findOne({
    where: { id: staffId, facilityId },
  });
  if (!staffRecord) {
    const err = new Error('Facility staff record not found');
    err.statusCode = 404;
    throw err;
  }

  await staffRecord.destroy();
  return { deleted: true, id: staffId };
};
