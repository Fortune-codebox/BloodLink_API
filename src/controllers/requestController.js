import { validationResult } from 'express-validator';
import {
  BloodGroup,
  BloodRequest,
  DonorProfile,
  Facility,
  Response,
  sequelize,
} from '../models/index.js';
import { runMatchingBatch } from '../services/matching.service.js';

const formatValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      status: 'error',
      message: 'Validation error',
      errors: errors.array(),
    });
    return true;
  }
  return false;
};

/**
 * POST /api/requests
 * Facility-only (protected + requireVerifiedFacility).
 * Creates a BloodRequest and triggers Batch 1 Haversine matching.
 */
export const createRequest = async (req, res, next) => {
  try {
    if (formatValidationErrors(req, res)) return;

    const { bloodGroupId, unitsNeeded, urgency, deadline, patientReference } = req.body;

    const bloodGroup = await BloodGroup.findByPk(bloodGroupId);
    if (!bloodGroup) {
      return res.status(404).json({
        status: 'error',
        message: 'Blood group not found',
      });
    }

    const request = await BloodRequest.create({
      facilityId: req.facility.id,
      bloodGroupId,
      unitsNeeded,
      urgency,
      deadline: deadline || null,
      patientReference: patientReference || null,
      status: 'open',
      confirmedByFacility: true,
    });

    const matchResult = await runMatchingBatch({
      request,
      facility: req.facility,
      bloodGroupCode: bloodGroup.code,
      batch: 1,
    });

    return res.status(201).json({
      status: 'success',
      data: {
        request,
        matching: {
          batch: 1,
          matchesCount: matchResult.matchesCount,
          skippedReason: matchResult.skippedReason,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/requests
 * List blood requests with optional filters and pagination.
 */
export const getRequests = async (req, res, next) => {
  try {
    if (formatValidationErrors(req, res)) return;

    const { status, urgency, bloodGroupId, facilityId } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const offset = (page - 1) * limit;

    const where = {};
    if (status) where.status = status;
    if (urgency) where.urgency = urgency;
    if (bloodGroupId) where.bloodGroupId = bloodGroupId;
    if (facilityId) where.facilityId = facilityId;

    const { count, rows } = await BloodRequest.findAndCountAll({
      where,
      include: [
        { model: BloodGroup, as: 'bloodGroup', attributes: ['id', 'code'] },
        { model: Facility, as: 'facility', attributes: ['id', 'name', 'address', 'type'] },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    return res.status(200).json({
      status: 'success',
      data: {
        requests: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/requests/:id/respond
 * Donor responds ('accepted' | 'declined') to an open blood request.
 */
export const respondToRequest = async (req, res, next) => {
  try {
    if (formatValidationErrors(req, res)) return;

    const { status } = req.body;
    const { id: requestId } = req.params;

    const donor = await DonorProfile.findOne({ where: { userId: req.user.id } });
    if (!donor) {
      return res.status(403).json({
        status: 'error',
        message: 'Only registered donors can respond to blood requests',
      });
    }

    const result = await sequelize.transaction(async (transaction) => {
      const request = await BloodRequest.findByPk(requestId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!request) {
        return { error: { status: 404, message: 'Blood request not found' } };
      }

      if (request.status !== 'open') {
        return {
          error: {
            status: 400,
            message: `Cannot respond to a request with status '${request.status}'`,
          },
        };
      }

      const existing = await Response.findOne({
        where: { requestId: request.id, donorId: donor.id },
        transaction,
      });

      if (existing && existing.status !== 'offered') {
        return {
          error: {
            status: 409,
            message: `You have already responded to this request (${existing.status})`,
          },
        };
      }

      let responseRecord;
      if (existing) {
        existing.status = status;
        existing.respondedAt = new Date();
        responseRecord = await existing.save({ transaction });
      } else {
        responseRecord = await Response.create(
          {
            requestId: request.id,
            donorId: donor.id,
            status,
            respondedAt: new Date(),
          },
          { transaction }
        );
      }

      return { response: responseRecord, request };
    });

    if (result.error) {
      return res.status(result.error.status).json({
        status: 'error',
        message: result.error.message,
      });
    }

    return res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createRequest,
  getRequests,
  respondToRequest,
};

