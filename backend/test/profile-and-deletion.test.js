const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const authRouter = require('../routes/auth');
const User = require('../models/User');
const { hashPassword } = require('../utils/passwords');
const { generateToken } = require('../utils/auth');

function createTestApp(userDoc) {
  const app = express();
  app.use(express.json());

  // Mount auth router
  app.use('/api/auth', authRouter);
  return app;
}

test('GET /api/auth/profile returns authenticated user profile without exposing passwordHash', async () => {
  const dummyUser = {
    _id: '507f191e810c19729de860ea',
    name: 'Cyber Sentinel',
    email: 'sentinel@guardx.io',
    role: 'merchant',
    merchantId: 'ME003',
    merchantName: 'Cyber Sentinel',
    businessName: 'Sentinel Security Labs',
    upiId: 'me003@trustpay',
    phoneNumber: '+919876543210',
    phoneVerifiedAt: new Date(),
    googleLinked: false,
    passwordHash: '$2b$10$abcdefghijklmnopqrstuv',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-02'),
  };

  const origFindById = User.findById;
  User.findById = (id) => {
    const p = Promise.resolve(dummyUser);
    p.select = () => Promise.resolve(dummyUser);
    return p;
  };

  const app = createTestApp(dummyUser);
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });

  try {
    const token = generateToken({
      _id: dummyUser._id,
      name: dummyUser.name,
      email: dummyUser.email,
      role: dummyUser.role,
      merchantId: dummyUser.merchantId,
    });

    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.user.name, 'Cyber Sentinel');
    assert.equal(data.user.email, 'sentinel@guardx.io');
    assert.equal(data.user.merchantId, 'ME003');
    assert.equal(data.user.role, 'merchant');
    assert.equal(data.user.hasPassword, true);
    assert.equal('passwordHash' in data.user, false, 'passwordHash must never be exposed');
    assert.equal('password' in data.user, false, 'password must never be exposed');
  } finally {
    User.findById = origFindById;
    await new Promise(resolve => server.close(resolve));
  }
});

test('PATCH /api/auth/profile updates permitted fields and preserves immutable fields', async () => {
  const dummyUser = {
    _id: '507f191e810c19729de860ea',
    name: 'Old Name',
    email: 'old@guardx.io',
    role: 'merchant',
    merchantId: 'ME003',
    merchantName: 'Old Name',
    businessName: 'Old Business',
    phoneNumber: '+919876543210',
    async save() { return this; }
  };

  const origFindById = User.findById;
  const origExists = User.exists;
  User.findById = () => Promise.resolve(dummyUser);
  User.exists = () => Promise.resolve(false);

  const app = createTestApp(dummyUser);
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });

  try {
    const token = generateToken({
      _id: dummyUser._id,
      name: dummyUser.name,
      email: dummyUser.email,
      role: dummyUser.role,
      merchantId: dummyUser.merchantId,
    });

    const res = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/profile`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        name: 'New GuardX Corp',
        businessName: 'GuardX Enterprise Solutions',
        role: 'user', // Attacker attempts to change role
        merchantId: 'ME001' // Attacker attempts to change merchantId
      })
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(dummyUser.name, 'New GuardX Corp');
    assert.equal(dummyUser.businessName, 'GuardX Enterprise Solutions');
    // Role and merchantId remain untouched!
    assert.equal(dummyUser.role, 'merchant');
    assert.equal(dummyUser.merchantId, 'ME003');
  } finally {
    User.findById = origFindById;
    User.exists = origExists;
    await new Promise(resolve => server.close(resolve));
  }
});

test('DELETE /api/auth/account requires DELETE confirmation and deletes authenticated user', async () => {
  const dummyUser = {
    _id: '507f191e810c19729de860ea',
    name: 'Merchant To Delete',
    email: 'del@guardx.io',
    role: 'merchant',
    merchantId: 'ME003',
    passwordHash: hashPassword('CorrectPassword123!'),
  };

  let deletedId = null;
  const origFindById = User.findById;
  const origDeleteOne = User.deleteOne;

  User.findById = () => {
    const p = Promise.resolve(dummyUser);
    p.select = () => Promise.resolve(dummyUser);
    return p;
  };
  User.deleteOne = async ({ _id }) => {
    deletedId = _id.toString();
    return { acknowledged: true, deletedCount: 1 };
  };

  const app = createTestApp(dummyUser);
  const server = await new Promise(resolve => {
    const listener = app.listen(0, '127.0.0.1', () => resolve(listener));
  });

  try {
    const token = generateToken({
      _id: dummyUser._id,
      name: dummyUser.name,
      email: dummyUser.email,
      role: dummyUser.role,
      merchantId: dummyUser.merchantId,
    });

    // 1. Missing DELETE confirmation should fail
    const badConfirmRes = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/account`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ confirmation: 'NO', password: 'CorrectPassword123!' })
    });
    assert.equal(badConfirmRes.status, 400);

    // 2. Incorrect password should fail
    const badPassRes = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/account`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ confirmation: 'DELETE', password: 'WrongPassword' })
    });
    assert.equal(badPassRes.status, 400);

    // 3. Valid confirmation and password succeeds
    const successRes = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/account`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ confirmation: 'DELETE', password: 'CorrectPassword123!' })
    });
    assert.equal(successRes.status, 200);
    const successData = await successRes.json();
    assert.equal(successData.success, true);
    assert.equal(deletedId, dummyUser._id);
  } finally {
    User.findById = origFindById;
    User.deleteOne = origDeleteOne;
    await new Promise(resolve => server.close(resolve));
  }
});
