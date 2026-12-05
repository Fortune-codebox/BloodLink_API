import {
  createAdminProfile,
  getAdminProfileByUserId,
  updateAdminProfile,
} from '../services/adminService.js';

export async function createAdmin(req, res, next) {
  try {
    const profile = await createAdminProfile(req.user.id, req.body);
    return res.status(201).json({
      status: 'success',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdmin(req, res, next) {
  try {
    const profile = await getAdminProfileByUserId(req.user.id);
    return res.status(200).json({
      status: 'success',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdmin(req, res, next) {
  try {
    const profile = await updateAdminProfile(req.user.id, req.body);
    return res.status(200).json({
      status: 'success',
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}