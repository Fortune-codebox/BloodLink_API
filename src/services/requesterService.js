import { FamilyRequester, User } from '../models/index.js';

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function createRequesterProfile(userId, { patientReference = null } = {}) {
  if (!userId) {
    throw createHttpError('userId is required', 400);
  }

  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('User not found', 404);
  }

  const existing = await FamilyRequester.findOne({ where: { userId } });
  if (existing) {
    throw createHttpError('Family requester profile already exists for this user', 409);
  }

  const normalizedRef =
    typeof patientReference === 'string' && patientReference.trim().length > 0
      ? patientReference.trim()
      : null;

  return FamilyRequester.create({
    userId,
    patientReference: normalizedRef,
  });
}

export async function getRequesterProfileByUserId(userId) {
  const profile = await FamilyRequester.findOne({ where: { userId } });
  if (!profile) {
    throw createHttpError('Family requester profile not found', 404);
  }
  return profile;
}

export async function updateRequesterProfile(userId, { patientReference } = {}) {
  const profile = await getRequesterProfileByUserId(userId);

  if (patientReference !== undefined) {
    profile.patientReference =
      typeof patientReference === 'string' && patientReference.trim().length > 0
        ? patientReference.trim()
        : null;
  }

  await profile.save();
  return profile;
}