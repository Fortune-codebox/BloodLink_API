import { Admin, User } from '../models/index.js';

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

function normalizePermissions(permissions) {
  if (permissions === undefined || permissions === null) {
    return null;
  }
  return permissions;
}

export async function createAdminProfile(userId, { permissions = null } = {}) {
  if (!userId) {
    throw createHttpError('userId is required', 400);
  }

  const user = await User.findByPk(userId);
  if (!user) {
    throw createHttpError('User not found', 404);
  }

  const existing = await Admin.findOne({ where: { userId } });
  if (existing) {
    throw createHttpError('Admin profile already exists for this user', 409);
  }

  return Admin.create({
    userId,
    permissions: normalizePermissions(permissions),
  });
}

export async function getAdminProfileByUserId(userId) {
  const profile = await Admin.findOne({ where: { userId } });
  if (!profile) {
    throw createHttpError('Admin profile not found', 404);
  }
  return profile;
}

export async function updateAdminProfile(userId, { permissions } = {}) {
  const profile = await getAdminProfileByUserId(userId);

  if (permissions !== undefined) {
    profile.permissions = normalizePermissions(permissions);
  }

  await profile.save();
  return profile;
}