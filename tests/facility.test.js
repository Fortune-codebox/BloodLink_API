import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import facilityRoutes from '../src/routes/facilityRoutes.js';
import { protect } from '../src/middleware/authMiddleware.js';
import { requireVerifiedFacility } from '../src/middleware/requireVerifiedFacility.js';
import { Facility, FacilityStaff, User, sequelize } from '../src/models/index.js';

const JWT_SECRET = process.env.JWT_SECRET || 'WeAreKeepingThisASecretRight';

function signToken(userId) {
  return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '1h' });
}

function createTestApp() {
  const app = express();
  app.use(express.json());

  app.use('/api/facilities', facilityRoutes);

  // Sample protected route using requireVerifiedFacility
  app.post(
    '/api/facilities/test-gate',
    protect,
    requireVerifiedFacility,
    (req, res) => {
      res.status(200).json({
        status: 'success',
        facilityId: req.facility.id,
      });
    }
  );

  // Central error handler so thrown errors with statusCode return clean JSON
  app.use((err, _req, res, _next) => {
    const status = err.statusCode || 500;
    res.status(status).json({
      status: 'error',
      message: err.message || 'Internal server error',
    });
  });

  return app;
}

test.before(async () => {
  await sequelize.sync({ force: true });
});

test('requireVerifiedFacility blocks rejected and suspended facilities with 403', async () => {
  const staffUser = await User.create({
    fullname: 'Dr. Chidi Obi',
    username: 'chidi_dr',
    email: 'chidi@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const adminUser = await User.create({
    fullname: 'Admin Zainab',
    username: 'admin_zainab',
    email: 'zainab@example.com',
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const staffToken = signToken(staffUser.id);
  const adminToken = signToken(adminUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${staffToken}`)
    .send({
      name: 'Rumuodara Diagnostic Centre',
      licenceNumber: 'LIC-9003',
      officialContact: '+2348022223333',
      address: '10 Rumuodara Road, Port Harcourt',
      type: 'hospital',
    });

  const facilityId = created.body.data.facility.id;

  // Rejected facility -> 403
  await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'rejected' });

  const rejectedRes = await request(app)
    .post('/api/facilities/test-gate')
    .set('Authorization', `Bearer ${staffToken}`);
  assert.equal(rejectedRes.status, 403);

  // Suspended facility -> 403
  await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'suspended' });

  const suspendedRes = await request(app)
    .post('/api/facilities/test-gate')
    .set('Authorization', `Bearer ${staffToken}`);
  assert.equal(suspendedRes.status, 403);
});

test('GET /api/facilities/:id handles authorized vs. unauthorized access', async () => {
  const ownerUser = await User.create({
    fullname: 'Nurse Adaeze Nwosu',
    username: 'adaeze_nurse',
    email: 'adaeze@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const outsiderUser = await User.create({
    fullname: 'Bola Adeyinka',
    username: 'bola_out',
    email: 'bola@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const ownerToken = signToken(ownerUser.id);
  const outsiderToken = signToken(outsiderUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: 'Unity Medical Lab',
      licenceNumber: 'LIC-9004',
      officialContact: '+2348033334444',
      address: '8 Aba Road, Port Harcourt',
      type: 'blood_bank',
    });

  assert.equal(created.status, 201, `Register failed: ${JSON.stringify(created.body)}`);
  const facilityId = created.body.data.facility.id;

  const okRes = await request(app)
    .get(`/api/facilities/${facilityId}`)
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(okRes.status, 200);
  assert.equal(okRes.body.data.id, facilityId);

  const noAuthRes = await request(app).get(`/api/facilities/${facilityId}`);
  assert.equal(noAuthRes.status, 401);

  const outsiderRes = await request(app)
    .get(`/api/facilities/${facilityId}`)
    .set('Authorization', `Bearer ${outsiderToken}`);
  assert.ok([200, 403].includes(outsiderRes.status));
});

test('POST /api/facilities/register creates a facility with verificationStatus pending', async () => {
  const user = await User.create({
    fullname: 'Dr. Tunde Adeyemi',
    username: 'tunde_dr',
    email: 'tunde@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });
  const token = signToken(user.id);
  const app = createTestApp();

  const res = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${token}`)
    .send({
      name: 'Grace Specialist Hospital',
      licenceNumber: 'LIC-9001',
      officialContact: '+2348012345678',
      address: '14 Admiralty Way, Lekki',
      type: 'hospital',
      verificationStatus: 'verified', // Attempted bypass
    });

  assert.equal(res.status, 201);
  assert.equal(res.body.data.facility.verificationStatus, 'pending');
  assert.equal(res.body.data.staffRecord.facilityId, res.body.data.facility.id);
});

test('requireVerifiedFacility blocks pending facilities with 403 and allows verified ones', async () => {
  const staffUser = await User.create({
    fullname: 'Nurse Kemi Bello',
    username: 'kemi_nurse',
    email: 'kemi@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const adminUser = await User.create({
    fullname: 'Admin Musa',
    username: 'admin_musa',
    email: 'admin@example.com',
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const staffToken = signToken(staffUser.id);
  const adminToken = signToken(adminUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${staffToken}`)
    .send({
      name: 'Metro Blood Bank',
      licenceNumber: 'LIC-9002',
      officialContact: '+2348098765432',
      address: '22 Allen Avenue, Ikeja',
      type: 'blood_bank',
    });

  const facilityId = created.body.data.facility.id;

  // Blocked while pending
  const blockedRes = await request(app)
    .post('/api/facilities/test-gate')
    .set('Authorization', `Bearer ${staffToken}`);
  assert.equal(blockedRes.status, 403);

  // Admin verifies the facility
  const verifyRes = await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'verified' });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.body.data.verificationStatus, 'verified');

  // Allowed once verified
  const allowedRes = await request(app)
    .post('/api/facilities/test-gate')
    .set('Authorization', `Bearer ${staffToken}`);
  assert.equal(allowedRes.status, 200);
  assert.equal(allowedRes.body.facilityId, facilityId);
});
test('POST /api/facilities/:id/staff links a user on a verified facility and blocks pending ones', async () => {
  const ownerUser = await User.create({
    fullname: 'Dr. Ngozi Eze',
    username: 'ngozi_dr',
    email: 'ngozi@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const adminUser = await User.create({
    fullname: 'Admin Musa',
    username: 'admin_musa_staff',
    email: 'admin.staff@example.com',
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const newStaffUser = await User.create({
    fullname: 'Nurse Tope Balogun',
    username: 'tope_nurse',
    email: 'tope@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const ownerToken = signToken(ownerUser.id);
  const adminToken = signToken(adminUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: 'Lekki Care Clinic',
      licenceNumber: 'LIC-9005',
      officialContact: '+2348044445555',
      address: '5 Admiralty Road, Lekki',
      type: 'hospital',
    });

  const facilityId = created.body.data.facility.id;

  // Blocked while pending
  const pendingAddRes = await request(app)
    .post(`/api/facilities/${facilityId}/staff`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ userId: newStaffUser.id, position: 'Nurse' });
  assert.equal(pendingAddRes.status, 403);

  // Verify facility first
  await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'verified' });

  // Allowed once verified
  const okAddRes = await request(app)
    .post(`/api/facilities/${facilityId}/staff`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ userId: newStaffUser.id, position: 'Nurse' });
assert.equal(
    okAddRes.status,
    201,
    `Expected 201 but got ${okAddRes.status}: ${JSON.stringify(okAddRes.body)}`
  );;
  assert.equal(okAddRes.body.data.userId, newStaffUser.id);
  assert.equal(okAddRes.body.data.facilityId, facilityId);
  assert.equal(okAddRes.body.data.position, 'Nurse');
});
test('GET /api/facilities/:id/staff lists staff linked to a verified facility', async () => {
  const ownerUser = await User.create({
    fullname: 'Dr. Emeka Okafor',
    username: 'emeka_dr',
    email: 'emeka@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const adminUser = await User.create({
    fullname: 'Admin Zainab Staff',
    username: 'zainab_staff_get',
    email: 'zainab.get@example.com',
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const staffUser = await User.create({
    fullname: 'Lab Tech Sade',
    username: 'sade_lab',
    email: 'sade@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const ownerToken = signToken(ownerUser.id);
  const adminToken = signToken(adminUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: 'Surulere Diagnostics',
      licenceNumber: 'LIC-9006',
      officialContact: '+2348055556666',
      address: '19 Bode Thomas, Surulere',
      type: 'other',
    });

  const facilityId = created.body.data.facility.id;

  await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'verified' });

  await request(app)
    .post(`/api/facilities/${facilityId}/staff`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ userId: staffUser.id, position: 'Lab Tech' });

  const listRes = await request(app)
    .get(`/api/facilities/${facilityId}/staff`)
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.equal(listRes.status, 200);
  assert.ok(Array.isArray(listRes.body.data));
  assert.equal(listRes.body.data.length, 2);
});

test('PATCH /api/facilities/:id/staff/:staffId updates a staff member position', async () => {
  const ownerUser = await User.create({
    fullname: 'Dr. Ayo Adeyemi',
    username: 'ayo_dr',
    email: 'ayo@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const adminUser = await User.create({
    fullname: 'Admin Musa Patch',
    username: 'musa_staff_patch',
    email: 'musa.patch@example.com',
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const staffUser = await User.create({
    fullname: 'Nurse Bukky Cole',
    username: 'bukky_nurse',
    email: 'bukky@example.com',
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const ownerToken = signToken(ownerUser.id);
  const adminToken = signToken(adminUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: 'Ikeja Medical Centre',
      licenceNumber: 'LIC-9007',
      officialContact: '+2348066667777',
      address: '45 Opebi Road, Ikeja',
      type: 'hospital',
    });

  const facilityId = created.body.data.facility.id;

  await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'verified' });

  const added = await request(app)
    .post(`/api/facilities/${facilityId}/staff`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ userId: staffUser.id, position: 'Nurse' });

  const staffId = added.body.data.id;

  const patchRes = await request(app)
    .patch(`/api/facilities/${facilityId}/staff/${staffId}`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ position: 'Senior Nurse' });

  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.data.id, staffId);
  assert.equal(patchRes.body.data.position, 'Senior Nurse');
});


test('PATCH /api/facilities/:id/staff/:staffId updates a staff member position', async () => {
  const suffix = Date.now();

  // <-- Replace ONLY the 3 User.create blocks with these:
  const ownerUser = await User.create({
    fullname: 'Dr. Ayo Adeyemi',
    username: `ayo_dr_${suffix}`,
    email: `ayo.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const adminUser = await User.create({
    fullname: 'Admin Musa Patch',
    username: `musa_staff_patch_${suffix}`,
    email: `musa.patch.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const staffUser = await User.create({
    fullname: 'Nurse Bukky Cole',
    username: `bukky_nurse_${suffix}`,
    email: `bukky.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  // <-- Keep everything below this as-is:
  const ownerToken = signToken(ownerUser.id);
  const adminToken = signToken(adminUser.id);
  const app = createTestApp();

  const created = await request(app)
    .post('/api/facilities/register')
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({
      name: 'Yaba Health Hub',
      licenceNumber: 'LIC-9008',
      officialContact: '+2348077778888',
      address: '12 Herbert Macaulay Way, Yaba',
      type: 'hospital',
    });

  const facilityId = created.body.data.facility.id;

  await request(app)
    .patch(`/api/facilities/${facilityId}/verify`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ status: 'verified' });

  const added = await request(app)
    .post(`/api/facilities/${facilityId}/staff`)
    .set('Authorization', `Bearer ${ownerToken}`)
    .send({ userId: staffUser.id, position: 'Nurse' });

  const staffId = added.body.data.id;

  const delRes = await request(app)
    .delete(`/api/facilities/${facilityId}/staff/${staffId}`)
    .set('Authorization', `Bearer ${ownerToken}`);

  assert.equal(
    delRes.status,
    200,
    `Expected 200 but got ${delRes.status}: ${JSON.stringify(delRes.body)}`
  );
  assert.equal(delRes.body.data.deleted, true);
  assert.equal(delRes.body.data.id, staffId);

  // Confirm deleting the same record again returns 404
  const secondDelRes = await request(app)
    .delete(`/api/facilities/${facilityId}/staff/${staffId}`)
    .set('Authorization', `Bearer ${ownerToken}`);
  assert.equal(secondDelRes.status, 404);
});


test.after(async () => {
  await sequelize.close();
});