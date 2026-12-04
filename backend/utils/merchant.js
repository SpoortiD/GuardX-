const mongoose = require('mongoose');
const Counter = require('../models/Counter');
const User = require('../models/User');
const MerchantReservation = require('../models/MerchantReservation');

/**
 * Formats a positive integer into a Merchant ID.
 * Follows the format ME followed by at least three digits: ME001, ME002, ME999, ME1000.
 */
function formatMerchantId(numericId) {
  if (!numericId || numericId < 1) throw new Error('Merchant ID numeric component must be a positive integer');
  return `ME${String(numericId).padStart(3, '0')}`;
}

/**
 * Extracts the numeric ID component from ME or legacy MER merchant IDs.
 * Returns null if invalid.
 */
function parseMerchantNumericId(merchantId) {
  const match = String(merchantId || '').match(/^(?:ME|MER)(\d+)$/i);
  return match ? parseInt(match[1], 10) : null;
}

/**
 * Allocates the lowest available positive numeric merchant ID.
 * Concurrency-safe via atomic reservations and unique MongoDB indexes.
 * If merchant ME003 was deleted while ME004 and ME005 exist, ME003 will be allocated next.
 */
async function generateMerchantId() {
  const maxAttempts = 100;
  let attempt = 0;

  while (attempt < maxAttempts) {
    attempt++;

    // 1. Gather all currently used numeric IDs from both User and active MerchantReservation
    const [existingUsers, existingReservations] = await Promise.all([
      User.find({ role: 'merchant', merchantId: { $exists: true, $ne: null } })
        .select('merchantId')
        .lean(),
      MerchantReservation.find({})
        .select('_id numericId expiresAt status')
        .lean()
    ]);

    const usedNumbers = new Set();
    const now = new Date();

    for (const u of existingUsers) {
      const num = parseMerchantNumericId(u.merchantId);
      if (num !== null) usedNumbers.add(num);
    }

    for (const res of existingReservations) {
      // If reservation is expired and unconfirmed, ignore it
      if (res.status === 'reserved' && res.expiresAt && new Date(res.expiresAt) <= now) {
        continue;
      }
      if (res.numericId) {
        usedNumbers.add(res.numericId);
      } else {
        const num = parseMerchantNumericId(res._id);
        if (num !== null) usedNumbers.add(num);
      }
    }

    // 2. Find the lowest available positive integer starting at 1
    let candidate = 1;
    while (usedNumbers.has(candidate)) {
      candidate++;
    }

    const candidateMerchantId = formatMerchantId(candidate);

    // Double check User existence directly
    const userExists = await User.exists({ merchantId: candidateMerchantId });
    if (userExists) {
      usedNumbers.add(candidate);
      continue;
    }

    // 3. Concurrency-safe atomic reservation
    try {
      await MerchantReservation.create({
        _id: candidateMerchantId,
        numericId: candidate,
        status: 'reserved',
        reservedAt: new Date(),
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes temporary hold
      });

      // Synchronize legacy Counter document if present
      if (mongoose.connection?.readyState === 1) {
        try {
          await Counter.findByIdAndUpdate(
            'merchantId',
            { $max: { sequence: candidate } },
            { upsert: true }
          );
        } catch (_) {
          // Non-critical legacy sync
        }
      }

      return candidateMerchantId;
    } catch (err) {
      // Duplicate key error (code 11000) means another concurrent signup reserved this ID.
      // Retry immediately to pick the next lowest free ID.
      if (err.code === 11000 || String(err.message).includes('E11000')) {
        continue;
      }
      throw err;
    }
  }

  throw new Error('Unable to allocate a unique Merchant ID after maximum retry attempts');
}

/**
 * Confirms a temporary reservation as permanently allocated to a merchant.
 */
async function confirmMerchantId(merchantId) {
  if (mongoose.connection?.readyState !== 1) return;
  const numericId = parseMerchantNumericId(merchantId);
  await MerchantReservation.findOneAndUpdate(
    { _id: merchantId },
    {
      $set: { status: 'allocated' },
      $unset: { expiresAt: 1 },
      $setOnInsert: { numericId }
    },
    { upsert: true }
  );
}

/**
 * Releases a merchant ID reservation so the gap becomes immediately reusable.
 */
async function releaseMerchantId(merchantId) {
  if (!merchantId || mongoose.connection?.readyState !== 1) return;
  await MerchantReservation.deleteOne({ _id: merchantId });
}

module.exports = {
  generateMerchantId,
  confirmMerchantId,
  releaseMerchantId,
  formatMerchantId,
  parseMerchantNumericId,
};
