import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateHaversineKm,
  escalateStaleRequest,
  findEligibleDonors,
  runMatchingBatch,
} from '../src/services/matching.service.js';

const GROUP_IDS = {
  'A+': '00000000-0000-0000-0000-000000000001',
  'A-': '00000000-0000-0000-0000-000000000002',
  'B+': '00000000-0000-0000-0000-000000000003',
  'B-': '00000000-0000-0000-0000-000000000004',
  'AB+': '00000000-0000-0000-0000-000000000005',
  'AB-': '00000000-0000-0000-0000-000000000006',
  'O+': '00000000-0000-0000-0000-000000000007',
  'O-': '00000000-0000-0000-0000-000000000008',
};

// Matches src/seeders/20260101000002-compatibility-rules.js
const COMPATIBILITY_MATRIX = {
  'O-': ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
  'O+': ['A+', 'B+', 'AB+', 'O+'],
  'A-': ['A+', 'A-', 'AB+', 'AB-'],
  'A+': ['A+', 'AB+'],
  'B-': ['B+', 'B-', 'AB+', 'AB-'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB+', 'AB-'],
  'AB+': ['AB+'],
};

const ALL_RULES = Object.entries(COMPATIBILITY_MATRIX).flatMap(([donorCode, recipientCodes]) =>
  recipientCodes.map((recipientCode) => ({
    donorGroupId: GROUP_IDS[donorCode],
    recipientGroupId: GROUP_IDS[recipientCode],
  }))
);

const CODE_BY_ID = Object.fromEntries(Object.entries(GROUP_IDS).map(([code, id]) => [id, code]));

const createMockModels = ({ donors = [], initialMatches = [], requests = [] } = {}) => {
  const matchesStore = [...initialMatches];

  const CompatibilityRuleModel = {
    async findAll({ where }) {
      return ALL_RULES.filter((r) => r.recipientGroupId === where.recipientGroupId);
    },
  };

  const BloodGroupModel = {
    async findByPk(id) {
      return CODE_BY_ID[id] ? { id, code: CODE_BY_ID[id] } : null;
    },
  };

  const DonorProfileModel = {
    async findAll({ where }) {
      const allowedGroupIds = where.bloodGroupId?.[Symbol.for('in')] || null;
      const excludedIds = where.id?.[Symbol.for('notIn')] || [];

      return donors.filter((d) => {
        if (d.available !== true || d.status !== 'active') return false;
        if (d.lat == null || d.lng == null) return false;
        if (allowedGroupIds && !allowedGroupIds.includes(d.bloodGroupId)) return false;
        if (excludedIds.includes(d.id)) return false;
        return true;
      });
    },
  };

  const RequestMatchModel = {
    async findAll({ where }) {
      return matchesStore.filter((m) => m.requestId === where.requestId);
    },
    async findOne({ where }) {
      return (
        matchesStore.find(
          (m) => m.requestId === where.requestId && (where.batch == null || m.batch === where.batch)
        ) || null
      );
    },
    async bulkCreate(rows) {
      const created = rows.map((row, idx) => ({ id: `match-${matchesStore.length + idx + 1}`, ...row }));
      matchesStore.push(...created);
      return created;
    },
  };

  const BloodRequestModel = {
    async findAll({ where }) {
      return requests.filter((r) => r.status === where.status);
    },
  };

  return {
    models: {
      CompatibilityRuleModel,
      BloodGroupModel,
      DonorProfileModel,
      RequestMatchModel,
      BloodRequestModel,
    },
    matchesStore,
  };
};

describe('Matching Service', () => {
  it('computes Haversine distance accurately in km', () => {
    assert.equal(calculateHaversineKm(6.5244, 3.3792, 6.5244, 3.3792), 0);

    // Lagos Island to Lekki (~13.3 km)
    const dist = calculateHaversineKm(6.5244, 3.3792, 6.4478, 3.4723);
    assert.ok(dist > 12 && dist < 15, `Expected ~13.3 km, got ${dist}`);
  });

  it('O- request only notifies compatible (O-) donors with Lead payload contract', async () => {
    const facility = {
      id: 'fac-1',
      name: 'Lagos General Hospital',
      lat: 6.5244,
      lng: 3.3792,
    };

    const request = {
      id: 'req-o-neg',
      facilityId: facility.id,
      bloodGroupId: GROUP_IDS['O-'],
      unitsNeeded: 2,
      unitsReceived: 0,
      urgency: 'critical',
      status: 'open',
      deadline: new Date('2026-12-06T00:00:00Z'),
    };

    // One donor per blood group, all within 15 km
    const donors = Object.entries(GROUP_IDS).map(([code, bloodGroupId], idx) => ({
      id: `donor-${code}`,
      userId: `user-${code}`,
      bloodGroupId,
      available: true,
      status: 'active',
      lat: 6.5244 + idx * 0.001,
      lng: 3.3792,
    }));

    const { models, matchesStore } = createMockModels({ donors });
    const calls = [];
    const mockNotifier = async (userIds, payload) => {
      calls.push({ userIds, payload });
    };

    const result = await runMatchingBatch({
      request,
      facility,
      batch: 1,
      models,
      notifier: mockNotifier,
    });

    assert.equal(result.matchesCount, 1);
    assert.equal(matchesStore.length, 1);
    assert.equal(matchesStore[0].donorId, 'donor-O-');
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0].userIds, ['user-O-']);
    assert.equal(calls[0].payload.type, 'request_alert');
    assert.equal(calls[0].payload.data.bloodGroup, 'O-');
    assert.equal(calls[0].payload.data.facilityName, 'Lagos General Hospital');
  });

  it('Batch 1 caps at 20 within 15 km; critical escalateStaleRequest triggers Batch 2 at 10m up to 25 km', async () => {
    const facility = {
      id: 'fac-1',
      name: 'Lagos General Hospital',
      lat: 6.5244,
      lng: 3.3792,
    };

    const createdAt = new Date('2026-12-05T00:00:00Z');
    const request = {
      id: 'req-critical',
      facilityId: facility.id,
      bloodGroupId: GROUP_IDS['O-'],
      unitsNeeded: 3,
      unitsReceived: 0,
      urgency: 'critical',
      status: 'open',
      createdAt,
      facility,
      bloodGroup: { id: GROUP_IDS['O-'], code: 'O-' },
      async save() {
        return this;
      },
    };

    // 22 donors within 15 km, 1 donor at ~20 km (within 25 km), 1 donor at ~35 km (> 30 km cap)
    const donors = Array.from({ length: 22 }, (_, i) => ({
      id: `donor-near-${i}`,
      userId: `user-near-${i}`,
      bloodGroupId: GROUP_IDS['O-'],
      available: true,
      status: 'active',
      lat: 6.5244 + (i + 1) * 0.003,
      lng: 3.3792,
    }));

    donors.push(
      {
        id: 'donor-20km',
        userId: 'user-20km',
        bloodGroupId: GROUP_IDS['O-'],
        available: true,
        status: 'active',
        lat: 6.5244 + 0.18, // ~20 km
        lng: 3.3792,
      },
      {
        id: 'donor-35km',
        userId: 'user-35km',
        bloodGroupId: GROUP_IDS['O-'],
        available: true,
        status: 'active',
        lat: 6.5244 + 0.315, // ~35 km (exceeds 25 km and 30 km max)
        lng: 3.3792,
      }
    );

    const { models, matchesStore } = createMockModels({ donors, requests: [request] });
    const batch1Users = [];
    const batch2Users = [];

    const batch1 = await runMatchingBatch({
      request,
      facility,
      batch: 1,
      models,
      notifier: async (userIds) => batch1Users.push(...userIds),
    });

    assert.equal(batch1.matchesCount, 20);
    assert.equal(batch1Users.length, 20);

    // 5 minutes later -> too early for critical (10 mins)
    const tooEarly = await escalateStaleRequest({
      now: new Date(createdAt.getTime() + 5 * 60 * 1000),
      models,
      notifier: async (userIds) => batch2Users.push(...userIds),
    });
    assert.equal(tooEarly.length, 0);

    // 10 minutes later -> triggers Batch 2 up to 25 km, excluding Batch 1 and 35 km donor
    const escalated = await escalateStaleRequest({
      now: new Date(createdAt.getTime() + 10 * 60 * 1000),
      models,
      notifier: async (userIds) => batch2Users.push(...userIds),
    });

    assert.equal(escalated.length, 1);
    assert.equal(escalated[0].matchesCount, 3); // donor-near-20, donor-near-21, donor-20km
    assert.equal(matchesStore.length, 23);
    assert.deepEqual(batch2Users, ['user-near-20', 'user-near-21', 'user-20km']);

    // Calling again does NOT create Batch 3
    const noBatch3 = await escalateStaleRequest({
      now: new Date(createdAt.getTime() + 60 * 60 * 1000),
      models,
      notifier: async (userIds) => batch2Users.push(...userIds),
    });
    assert.equal(noBatch3.length, 0);
  });

  it('stops matching when unitsReceived >= unitsNeeded and does not read location.lat JSON', async () => {
    const facilityWithoutCoords = {
      id: 'fac-no-coords',
      name: 'No Coords Hospital',
      location: { lat: 6.5244, lng: 3.3792 },
    };

    const fulfilledRequest = {
      id: 'req-fulfilled',
      facilityId: facilityWithoutCoords.id,
      bloodGroupId: GROUP_IDS['O-'],
      unitsNeeded: 2,
      unitsReceived: 2,
      urgency: 'routine',
      status: 'open',
    };

    const { models } = createMockModels({ donors: [] });
    const fulfilledResult = await findEligibleDonors({
      request: fulfilledRequest,
      facility: { ...facilityWithoutCoords, lat: 6.5244, lng: 3.3792 },
      models,
    });
    assert.equal(fulfilledResult.donors.length, 0);
    assert.match(fulfilledResult.skippedReason, /fulfilled/);

    const openRequest = { ...fulfilledRequest, unitsReceived: 0 };
    const noCoordsResult = await findEligibleDonors({
      request: openRequest,
      facility: facilityWithoutCoords,
      models,
    });
    assert.equal(noCoordsResult.donors.length, 0);
    assert.match(noCoordsResult.skippedReason, /Facility coordinates/);
  });
});
