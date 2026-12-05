import {
  createRequesterProfile,
  getRequesterProfileByUserId,
  updateRequesterProfile,
} from '../services/requesterService.js';

function resolveUserId(req) {
  return req.user?.id || req.user?.userId || req.body?.userId || req.params?.userId;
}

export async function createRequester(req, res, next) {
  try {
    const userId = resolveUserId(req);
    const profile = await createRequesterProfile(userId, {
      patientReference: req.body?.patientReference,
    });

    return res.status(201).json({
      success: true,
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getRequester(req, res, next) {
  try {
    const userId = resolveUserId(req);
    const profile = await getRequesterProfileByUserId(userId);

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateRequester(req, res, next) {
  try {
    const userId = resolveUserId(req);
    const profile = await updateRequesterProfile(userId, {
      patientReference: req.body?.patientReference,
    });

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (err) {
    return next(err);
  }
}