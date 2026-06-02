const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName:  { type: String, required: true, trim: true },
  phone:     { type: String, required: true, unique: true, trim: true },
  email:     { type: String, trim: true, lowercase: true },
  password:  { type: String, required: true, select: false },
  nationalId:{ type: String },
  balance:   { type: Number, default: Number(process.env.STARTER_BALANCE) || 50000 },
  walletId:  { type: String },
  qrCode:    { type: String },            // stored data-url
  kycStatus: { type: String, enum: ['pending','verified','rejected'], default: 'pending' },
  isActive:  { type: Boolean, default: true },
  totalSent: { type: Number, default: 0 },
  totalReceived: { type: Number, default: 0 },
  linkedAccounts: [{
    provider: { type: String, enum: ['mtn_momo','airtel_money','bank'] },
    number: String,
    isVerified: { type: Boolean, default: false },
  }],
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

// Safe object (no password)
userSchema.methods.toSafe = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
