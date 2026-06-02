const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const transactionSchema = new mongoose.Schema({
  reference: {
    type: String,
    unique: true,
    default: () => 'AW' + Date.now() + uuidv4().substring(0,4).toUpperCase(),
  },
  type: {
    type: String,
    enum: ['transfer','deposit','withdrawal','merchant_payment'],
    default: 'transfer',
  },
  status: {
    type: String,
    enum: ['pending','completed','failed'],
    default: 'completed',
  },
  sender:   { type: String },   // phone
  receiver: { type: String },   // phone
  senderId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount:   { type: Number, required: true },
  fee:      { type: Number, default: 0 },
  currency: { type: String, default: 'UGX' },
  description: { type: String, default: '' },
  channel:  { type: String, enum: ['qr_scan','phone_number','mobile_money','app'], default: 'app' },
  note:     { type: String },
}, { timestamps: true });

transactionSchema.index({ sender: 1, createdAt: -1 });
transactionSchema.index({ receiver: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
