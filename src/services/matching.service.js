import { Op } from 'sequelize';
import {
  BloodGroup,
  BloodRequest,
  CompatibilityRule,
  DonorProfile,
  Facility,
  RequestMatch,
} from '../models/index.js';
import { notifyDonors } from './notificationService.stub.js';

const EARTH_RADIUS_KM = 6371;
const DEFAULT_BATCH_SIZE = 20;
const MAX_SEARCH_RADIUS_KM = 30;

export const URGENCY_RULES = {
  critical: { batch1RadiusKm: 15, delayMinutes: 10, batch2RadiusKm: 25 },
  urgent: { batch1RadiusKm: 15, delayMinutes: 20, batch2RadiusKm: 25 },
  routine: { batch1RadiusKm: 15, delayMinutes: 30, batch2RadiusKm: 30 },
};

const toRadians = (deg) => (deg * Math.PI) / 180;

/**
 * Compute great-circle distance in kilometers between two coordinates using Haversine.
 */
export const calculateHaversineKm = (lat1, lng1, lat2, lng2) => {
  const nLat1 = Number(lat1);
  const nLng1 = Number(lng1);
  const nLat2 = Number(lat2);
  const nLng2 = Number(lng2);

  if ([nLat1, nLng1, nLat2, nLng2].some((v) => Number.isNaN(v))) {
    throw new Error('Invalid coordinates provided to Haversine calculation');
  }

  const dLat = toRadians(nLat2 - nLat1);
  const dLng = toRadians(nLng2 - nLng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(nLat1)) *
      Math.cos(toRadians(nLat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
};

/**
 * Fetch all donor bloodGroupIds compatible with the requested recipient bloodGroupId.
 */
export const getCompatibleDonorGroupIds = async (
  recipientGroupId,
  CompatibilityRuleModel = CompatibilityRule
) => {
  const rules = await CompatibilityRuleModel.findAll({
    where: { recipientGroupId },
    attributes: ['donorGroupId'],
  });

  return rules.map((rule) => rule.donorGroupId);
};

/**
 * Resolve radius rules for a request urgency and batch (capped at 30 km, max Batch 2).
 */
export const getBatchRule = (urgency, batch = 1) => {
  const rule = URGENCY_RULES[urgency] || URGENCY_RULES.routine;
  const rawRadius = batch === 1 ? rule.batch1RadiusKm : rule.batch2RadiusKm;
  return {
    ...rule,
    radiusKm: Math.min(rawRadius, MAX_SEARCH_RADIUS_KM),
  };
};

/**
 * Find the nearest compatible, eligible, un-matched donors within the batch radius.
 */
export const findEligibleDonors = async ({
  request,
  facility,
  batch = 1,
  limit = DEFAULT_BATCH_SIZE,
  radiusKm,
  models = {},
}) => {
  const {
    CompatibilityRuleModel = CompatibilityRule,
    DonorProfileModel = DonorProfile,
    RequestMatchModel = RequestMatch,
  } = models;

  if (batch > 2) {
    return { donors: [], skippedReason: 'Batch capped at 2' };
  }

  if (request.unitsReceived >= request.unitsNeeded) {
    return { donors: [], skippedReason: 'Request already fulfilled' };
  }

  if (!facility || facility.lat == null || facility.lng == null) {
    return {
      donors: [],
      skippedReason: 'Facility coordinates (lat/lng) are not set',
    };
  }

  const compatibleGroupIds = await getCompatibleDonorGroupIds(
    request.bloodGroupId,
    CompatibilityRuleModel
  );

  if (compatibleGroupIds.length === 0) {
    return { donors: [], skippedReason: 'No compatibility rules found for blood group' };
  }

  const existingMatches = await RequestMatchModel.findAll({
    where: { requestId: request.id },
    attributes: ['donorId'],
  });
  const matchedDonorIds = existingMatches.map((m) => m.donorId);

  const today = new Date().toISOString().slice(0, 10);

  const whereClause = {
    bloodGroupId: { [Op.in]: compatibleGroupIds },
    available: true,
    status: 'active',
    lat: { [Op.ne]: null },
    lng: { [Op.ne]: null },
    [Op.or]: [{ nextEligibleDate: null }, { nextEligibleDate: { [Op.lte]: today } }],
  };

  if (matchedDonorIds.length > 0) {
    whereClause.id = { [Op.notIn]: matchedDonorIds };
  }

  const effectiveRadiusKm = Math.min(
    radiusKm ?? getBatchRule(request.urgency, batch).radiusKm,
    MAX_SEARCH_RADIUS_KM
  );

  const candidates = await DonorProfileModel.findAll({ where: whereClause });

  const scored = candidates
    .map((donor) => {
      const distanceKm = calculateHaversineKm(
        facility.lat,
        facility.lng,
        donor.lat,
        donor.lng
      );
      return { donor, distanceKm };
    })
    .filter(({ distanceKm }) => distanceKm <= effectiveRadiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);

  return { donors: scored, skippedReason: null };
};

/**
 * Execute a matching batch (1 or 2): find nearest compatible donors, persist RequestMatch
 * rows, and notify via Lead's notification service contract.
 */
export const runMatchingBatch = async ({
  request,
  facility,
  bloodGroupCode,
  batch = 1,
  limit = DEFAULT_BATCH_SIZE,
  radiusKm,
  models = {},
  notifier = notifyDonors,
}) => {
  const { RequestMatchModel = RequestMatch, BloodGroupModel = BloodGroup } = models;

  if (batch > 2) {
    return { matches: [], matchesCount: 0, skippedReason: 'Batch capped at 2' };
  }

  if (request.unitsReceived >= request.unitsNeeded) {
    return { matches: [], matchesCount: 0, skippedReason: 'Request already fulfilled' };
  }

  const { donors, skippedReason } = await findEligibleDonors({
    request,
    facility,
    batch,
    limit,
    radiusKm,
    models,
  });

  if (donors.length === 0) {
    return { matches: [], matchesCount: 0, skippedReason };
  }

  let resolvedBloodGroup = bloodGroupCode;
  if (!resolvedBloodGroup && BloodGroupModel?.findByPk) {
    const bg = await BloodGroupModel.findByPk(request.bloodGroupId);
    resolvedBloodGroup = bg?.code || request.bloodGroupId;
  }

  const now = new Date();
  const matchRows = donors.map(({ donor }) => ({
    requestId: request.id,
    donorId: donor.id,
    batch,
    notifiedAt: now,
  }));

  const matches = await RequestMatchModel.bulkCreate(matchRows, {
    ignoreDuplicates: true,
  });

  const userIds = donors.map(({ donor }) => donor.userId);
  const payload = {
    type: 'request_alert',
    channel: 'push',
    title: `${String(request.urgency).toUpperCase()} Blood Request (${resolvedBloodGroup || ''})`,
    body: `${facility.name} needs ${request.unitsNeeded} unit(s) of ${resolvedBloodGroup || 'compatible'} blood.`,
    data: {
      requestId: request.id,
      bloodGroup: resolvedBloodGroup || request.bloodGroupId,
      urgency: request.urgency,
      facilityName: facility.name,
      deadline: request.deadline ? new Date(request.deadline).toISOString() : null,
    },
  };

  await notifier(userIds, payload);

  return {
    matches,
    matchesCount: matches.length,
    skippedReason: null,
  };
};

/**
 * Escalate stale open requests to Batch 2 according to urgency timing & radius rules.
 * Marks requests expired if deadline has passed after Batch 2.
 */
export const escalateStaleRequest = async ({
  now = new Date(),
  limit = DEFAULT_BATCH_SIZE,
  models = {},
  notifier = notifyDonors,
} = {}) => {
  const {
    BloodRequestModel = BloodRequest,
    FacilityModel = Facility,
    BloodGroupModel = BloodGroup,
    RequestMatchModel = RequestMatch,
  } = models;

  const openRequests = await BloodRequestModel.findAll({
    where: { status: 'open' },
    include: [
      { model: FacilityModel, as: 'facility' },
      { model: BloodGroupModel, as: 'bloodGroup' },
    ],
  });

  const results = [];

  for (const request of openRequests) {
    if (request.unitsReceived >= request.unitsNeeded) {
      continue;
    }

    const batch2Exists = await RequestMatchModel.findOne({
      where: { requestId: request.id, batch: 2 },
      attributes: ['id'],
    });

    if (batch2Exists) {
      if (request.deadline && new Date(request.deadline) <= now) {
        request.status = 'expired';
        await request.save();
        results.push({ requestId: request.id, action: 'expired' });
      }
      continue;
    }

    const rule = getBatchRule(request.urgency, 2);
    const triggerAt = new Date(
      new Date(request.createdAt).getTime() + rule.delayMinutes * 60 * 1000
    );

    if (now < triggerAt) {
      continue;
    }

    const outcome = await runMatchingBatch({
      request,
      facility: request.facility,
      bloodGroupCode: request.bloodGroup?.code,
      batch: 2,
      limit,
      radiusKm: rule.radiusKm,
      models,
      notifier,
    });

    results.push({ requestId: request.id, batch: 2, ...outcome });
  }

  return results;
};

export default {
  URGENCY_RULES,
  calculateHaversineKm,
  getCompatibleDonorGroupIds,
  getBatchRule,
  findEligibleDonors,
  runMatchingBatch,
  escalateStaleRequest,
};
