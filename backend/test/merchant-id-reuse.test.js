const test = require('node:test');
const assert = require('node:assert/strict');
const {
  formatMerchantId,
  parseMerchantNumericId,
  generateMerchantId,
  releaseMerchantId,
  confirmMerchantId
} = require('../utils/merchant');
const User = require('../models/User');
const MerchantReservation = require('../models/MerchantReservation');

test('formatMerchantId formats numbers with at least three digits prefixed with ME', () => {
  assert.equal(formatMerchantId(1), 'ME001');
  assert.equal(formatMerchantId(2), 'ME002');
  assert.equal(formatMerchantId(999), 'ME999');
  assert.equal(formatMerchantId(1000), 'ME1000');
  assert.equal(formatMerchantId(12345), 'ME12345');
  assert.throws(() => formatMerchantId(0));
  assert.throws(() => formatMerchantId(-5));
});

test('parseMerchantNumericId extracts integer from ME and legacy MER formats', () => {
  assert.equal(parseMerchantNumericId('ME001'), 1);
  assert.equal(parseMerchantNumericId('ME003'), 3);
  assert.equal(parseMerchantNumericId('ME1000'), 1000);
  assert.equal(parseMerchantNumericId('MER005'), 5);
  assert.equal(parseMerchantNumericId('INVALID'), null);
});

test('gap-filling allocation logic allocates lowest available ID (e.g. ME003 when ME001, ME002, ME004, ME005 exist)', async () => {
  // Mock User and MerchantReservation finding
  const existingUsers = [
    { merchantId: 'ME001' },
    { merchantId: 'ME002' },
    // ME003 was deleted!
    { merchantId: 'ME004' },
    { merchantId: 'ME005' },
  ];
  const reservations = [];

  const originalUserFind = User.find;
  const originalUserExists = User.exists;
  const originalReservationFind = MerchantReservation.find;
  const originalReservationCreate = MerchantReservation.create;

  try {
    User.find = () => ({
      select: () => ({
        lean: () => Promise.resolve(existingUsers)
      })
    });

    User.exists = async ({ merchantId }) => {
      return existingUsers.some(u => u.merchantId === merchantId);
    };

    MerchantReservation.find = () => ({
      select: () => ({
        lean: () => Promise.resolve(reservations)
      })
    });

    MerchantReservation.create = async (doc) => {
      if (reservations.some(r => r._id === doc._id || r.numericId === doc.numericId)) {
        const err = new Error('Duplicate key error');
        err.code = 11000;
        throw err;
      }
      reservations.push(doc);
      return doc;
    };

    // First allocation must be ME003!
    const firstAllocated = await generateMerchantId();
    assert.equal(firstAllocated, 'ME003', 'Should allocate lowest available ID ME003 into the gap');

    // Confirm first allocation into users list
    existingUsers.push({ merchantId: firstAllocated });

    // Next allocation must be ME006!
    const secondAllocated = await generateMerchantId();
    assert.equal(secondAllocated, 'ME006', 'Should allocate next unused ID ME006');

    // Verify existing merchants were NOT renumbered
    assert.equal(existingUsers[2].merchantId, 'ME004');
    assert.equal(existingUsers[3].merchantId, 'ME005');
  } finally {
    User.find = originalUserFind;
    User.exists = originalUserExists;
    MerchantReservation.find = originalReservationFind;
    MerchantReservation.create = originalReservationCreate;
  }
});

test('concurrent allocations resolve to distinct IDs without duplicate collision', async () => {
  const existingUsers = [
    { merchantId: 'ME001' },
    { merchantId: 'ME002' },
  ];
  const reservations = [];

  const originalUserFind = User.find;
  const originalUserExists = User.exists;
  const originalReservationFind = MerchantReservation.find;
  const originalReservationCreate = MerchantReservation.create;

  try {
    User.find = () => ({
      select: () => ({
        lean: () => Promise.resolve(existingUsers)
      })
    });

    User.exists = async ({ merchantId }) => {
      return existingUsers.some(u => u.merchantId === merchantId);
    };

    MerchantReservation.find = () => ({
      select: () => ({
        lean: () => Promise.resolve([...reservations])
      })
    });

    MerchantReservation.create = async (doc) => {
      // Simulate race condition check
      if (reservations.some(r => r._id === doc._id || r.numericId === doc.numericId)) {
        const err = new Error('E11000 duplicate key error');
        err.code = 11000;
        throw err;
      }
      reservations.push(doc);
      return doc;
    };

    // Run 3 concurrent allocations
    const [id1, id2, id3] = await Promise.all([
      generateMerchantId(),
      generateMerchantId(),
      generateMerchantId()
    ]);

    const allocated = [id1, id2, id3];
    assert.equal(new Set(allocated).size, 3, 'All concurrent allocations must be unique');
    assert.deepEqual(allocated.sort(), ['ME003', 'ME004', 'ME005']);
  } finally {
    User.find = originalUserFind;
    User.exists = originalUserExists;
    MerchantReservation.find = originalReservationFind;
    MerchantReservation.create = originalReservationCreate;
  }
});
