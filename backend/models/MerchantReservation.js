const mongoose = require('mongoose');

const merchantReservationSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // e.g. 'ME001', 'ME003'
  numericId: { type: Number, required: true, unique: true },
  status: { type: String, enum: ['reserved', 'allocated'], default: 'reserved' },
  reservedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 5 * 60 * 1000) }, // 5-minute TTL for temporary holds
}, { timestamps: true, collection: 'merchantReservations' });

// TTL index to automatically release unconfirmed reservations after 5 minutes
// Only expires documents where status is 'reserved'
merchantReservationSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0, partialFilterExpression: { status: 'reserved' } }
);

module.exports = mongoose.models.MerchantReservation || mongoose.model('MerchantReservation', merchantReservationSchema);
