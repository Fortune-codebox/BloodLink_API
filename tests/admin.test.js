import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../src/app.js';
import sequelize from '../src/config/database.js';
import { User, Admin } from '../src/models/index.js';

function signToken(userId) {
  const secret = process.env.JWT_SECRET || 'test-secret';
  return jwt.sign({ id: userId }, secret, { expiresIn: '1h' });
}

test.after(async () => {
  await sequelize.close();
});

test('POST /api/admins creates an Admin profile for the authenticated user', async () => {
  const suffix = Date.now();
  const user = await User.create({
    fullname: 'System Administrator One',
    username: `adm_one_${suffix}`,
    email: `adm.one.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const token = signToken(user.id);

  const res = await request(app)
    .post('/api/admins')
    .set('Authorization', `Bearer ${token}`)
    .send({ permissions: { verifyFacilities: true } });

  assert.equal(res.status, 201, `Expected 201 but got ${res.status}: ${JSON.stringify(res.body)}`);
  assert.equal(res.body.data.userId, user.id);
  assert.deepEqual(res.body.data.permissions, { verifyFacilities: true });

  await Admin.destroy({ where: { id: res.body.data.id } });
  await User.destroy({ where: { id: user.id } });
});

test('POST /api/admins rejects duplicate profile for the same user with 409', async () => {
  const suffix = Date.now() + 1;
  const user = await User.create({
    fullname: 'System Administrator Duplicate',
    username: `adm_dup_${suffix}`,
    email: `adm.dup.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const token = signToken(user.id);

  const first = await request(app)
    .post('/api/admins')
    .set('Authorization', `Bearer ${token}`)
    .send({ permissions: ['manage_users'] });
  assert.equal(first.status, 201);

  const second = await request(app)
    .post('/api/admins')
    .set('Authorization', `Bearer ${token}`)
    .send({ permissions: ['manage_users'] });
  assert.equal(second.status, 409);

  await Admin.destroy({ where: { id: first.body.data.id } });
  await User.destroy({ where: { id: user.id } });
});

test('GET /api/admins/me and PATCH /api/admins/me fetch and update the profile', async () => {
  const suffix = Date.now() + 2;
  const user = await User.create({
    fullname: 'System Administrator Patch',
    username: `adm_patch_${suffix}`,
    email: `adm.patch.${suffix}@example.com`,
    password: 'hashed-password-placeholder',
    role: 'admin',
  });

  const token = signToken(user.id);

  const created = await request(app)
    .post('/api/admins')
    .set('Authorization', `Bearer ${token}`)
    .send({ permissions: { readOnly: true } });
  assert.equal(created.status, 201);

  const getRes = await request(app)
    .get('/api/admins/me')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(getRes.status, 200);
  assert.deepEqual(getRes.body.data.permissions, { readOnly: true });

  const patchRes = await request(app)
    .patch('/api/admins/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ permissions: { readOnly: false, verifyFacilities: true } });
  assert.equal(patchRes.status, 200);
  assert.deepEqual(patchRes.body.data.permissions, {
    readOnly: false,
    verifyFacilities: true,
  });

  await Admin.destroy({ where: { id: created.body.data.id } });
  await User.destroy({ where: { id: user.id } });
});