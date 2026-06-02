const router      = require('express').Router();
const QRCode      = require('qrcode');
const User        = require('../models/User');
const Transaction = require('../models/Transaction');
const { requireAuth } = require('../middleware/auth');

// ── Dashboard home ─────────────────────────────────────────────────────────────
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id);
    if (!user) { req.session.destroy(); return res.redirect('/login'); }

    // Refresh session user
    req.session.user = user.toSafe();

    const transactions = await Transaction.find({
      $or: [{ sender: user.phone }, { receiver: user.phone }],
    }).sort({ createdAt: -1 }).limit(5);

    const txWithType = transactions.map(t => ({
      ...t.toObject(),
      direction: t.sender === user.phone ? 'sent' : 'received',
    }));

    // Summary stats
    const now  = new Date();
    const som  = new Date(now.getFullYear(), now.getMonth(), 1);
    const [sentAgg, recvAgg] = await Promise.all([
      Transaction.aggregate([
        { $match: { sender: user.phone, status: 'completed', createdAt: { $gte: som } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { receiver: user.phone, status: 'completed', createdAt: { $gte: som } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ]);

    res.render('dashboard', {
      user,
      transactions: txWithType,
      sentThisMonth:  sentAgg[0]?.total || 0,
      recvThisMonth:  recvAgg[0]?.total || 0,
    });
  } catch (err) {
    next(err);
  }
});

// ── My QR Code ────────────────────────────────────────────────────────────────
router.get('/my-qr', requireAuth, async (req, res) => {
  const user = await User.findById(req.session.user._id);
  if (!user.qrCode) {
    const qrPayload = JSON.stringify({ userId: user._id, walletId: user.walletId, phone: user.phone, type: 'personal' });
    user.qrCode = await QRCode.toDataURL(qrPayload, { width: 300, color: { dark: '#1A56DB' } });
    await user.save();
  }
  res.render('myqr', { user });
});

// ── Scan QR (form-based receiver lookup) ─────────────────────────────────────
router.get('/scan', requireAuth, (req, res) => res.render('scan', { user: req.session.user, error: null, scanned: null }));

router.post('/scan', requireAuth, async (req, res) => {
  try {
    const { qrData } = req.body;
    const parsed = JSON.parse(qrData);
    const receiver = await User.findOne({ phone: parsed.phone });
    if (!receiver) return res.render('scan', { user: req.session.user, error: 'QR code recipient not found.', scanned: null });
    res.render('scan', { user: req.session.user, error: null, scanned: { name: receiver.fullName, phone: receiver.phone } });
  } catch {
    res.render('scan', { user: req.session.user, error: 'Invalid QR code.', scanned: null });
  }
});

// ── Settings / Profile ────────────────────────────────────────────────────────
router.get('/settings', requireAuth, async (req, res) => {
  const user = await User.findById(req.session.user._id);
  res.render('settings', { user, success: req.query.msg || null, error: null });
});

router.post('/settings/profile', requireAuth, async (req, res) => {
  try {
    const { fullName, email } = req.body;
    const user = await User.findByIdAndUpdate(
      req.session.user._id,
      { fullName: fullName.trim(), email: email?.trim() },
      { new: true }
    );
    req.session.user = user.toSafe();
    res.redirect('/settings?msg=Profile+updated+successfully');
  } catch (err) {
    const user = await User.findById(req.session.user._id);
    res.render('settings', { user, success: null, error: err.message });
  }
});

router.post('/settings/password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const user = await User.findById(req.session.user._id).select('+password');
  const ok = await user.comparePassword(currentPassword);
  if (!ok) {
    return res.render('settings', { user, success: null, error: 'Current password is incorrect.' });
  }
  if (newPassword.length < 6) {
    return res.render('settings', { user, success: null, error: 'New password too short.' });
  }
  if (newPassword !== confirmPassword) {
    return res.render('settings', { user, success: null, error: 'New passwords do not match.' });
  }
  user.password = newPassword;
  await user.save();
  res.redirect('/settings?msg=Password+changed+successfully');
});

module.exports = router;
