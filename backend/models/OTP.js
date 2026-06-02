const mongoose = require('mongoose');
const crypto = require('crypto');

const otpSchema = new mongoose.Schema({
  phone:   { type: String, required: true },
  code:    { type: String, required: true },
  purpose: { type: String, enum: ['register','login','reset'], required: true },
  isUsed:  { type: Boolean, default: false },
  expiresAt: { type: Date, index: { expires: 0 } },
});

otpSchema.statics.create_ = async function(phone, purpose) {
  await this.deleteMany({ phone, purpose });
  const code = crypto.randomInt(100000, 999999).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
  return this.create({ phone, code, purpose, expiresAt });
};

otpSchema.statics.verify_ = async function(phone, code, purpose) {
  const rec = await this.findOne({ phone, purpose, isUsed: false, expiresAt: { $gt: new Date() } });
  if (!rec) return { ok: false, reason: 'OTP expired or not found' };
  if (rec.code !== code) return { ok: false, reason: 'Incorrect OTP' };
  rec.isUsed = true;
  await rec.save();
  return { ok: true };
};

module.exports = mongoose.model('OTP', otpSchema);
