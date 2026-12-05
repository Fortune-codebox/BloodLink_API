import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { User, FamilyRequester } from '../src/models/index.js';

function signToken(userId) {
  const secret = process.env.JWT_SECRET || 'test-secret';
  return jwt.sign({ id: userId }, secret, { expiresIn: '1h' });
}

test.after(async () => {
  await sequelize.close();
});

test('POST /api/requesters creates a FamilyRequester profile for the authenticated user', async () => {
  const suffix = Date.now();
  const user = await User.create({
    fullname: 'Requester One',
    username: `req_one_${suffix}`,
    email: `req.one.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const token = signToken(user.id);

  const res = await request(app)
    .post('/api/requesters')
    .set('Authorization', `Bearer ${token}`)
    .send({ patientReference: 'REF-1001' });

  assert.equal(res.status, 201, `Expected 201 but got ${res.status}: ${JSON.stringify(res.body)}`);
  assert.equal(res.body.data.userId, user.id);
  assert.equal(res.body.data.patientReference, 'REF-1001');

  await FamilyRequester.destroy({ where: { id: res.body.data.id } });
  await User.destroy({ where: { id: user.id } });
});

test('POST /api/requesters rejects duplicate profile for the same user with 409', async () => {
  const suffix = Date.now() + 1;
  const user = await User.create({
    fullname: 'Requester Dup',
    username: `req_dup_${suffix}`,
    email: `req.dup.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const token = signToken(user.id);

  const first = await request(app)
    .post('/api/requesters')
    .set('Authorization', `Bearer ${token}`)
    .send({ patientReference: 'REF-2001' });
  assert.equal(first.status, 201);

  const second = await request(app)
    .post('/api/requesters')
    .set('Authorization', `Bearer ${token}`)
    .send({ patientReference: 'REF-2002' });
  assert.equal(second.status, 409);

  await FamilyRequester.destroy({ where: { id: first.body.data.id } });
  await User.destroy({ where: { id: user.id } });
});

test('GET /api/requesters/me and PATCH /api/requesters/me fetch and update the profile', async () => {
  const suffix = Date.now() + 2;
  const user = await User.create({
    fullname: 'Requester Patch',
    username: `req_patch_${suffix}`,
    email: `req.patch.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'user',
  });

  const token = signToken(user.id);

  const created = await request(app)
    .post('/api/requesters')
    .set('Authorization', `Bearer ${token}`)
    .send({ patientReference: 'REF-3001' });
  assert.equal(created.status, 201);

  const getRes = await request(app)
    .get('/api/requesters/me')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(getRes.status, 200);
  assert.equal(getRes.body.data.patientReference, 'REF-3001');

  const patchRes = await request(app)
    .patch('/api/requesters/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ patientReference: 'REF-3001-UPDATED' });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.data.patientReference, 'REF-3001-UPDATED');

  await FamilyRequester.destroy({ where: { id: created.body.data.id } });
  await User.destroy({ where: { id: user.id } });
});