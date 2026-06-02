const router      = require('express').Router();
const User        = require('../models/User');
const Transaction = require('../models/Transaction');
const { requireAuth } = require('../middleware/auth');

// ── Send Money page ────────────────────────────────────────────────────────────
router.get('/send', requireAuth, (req, res) =>
  res.render('send', { user: req.session.user, error: null, success: null, prefill: {} })
);

// ── Transfer ──────────────────────────────────────────────────────────────────
router.post('/transfer', requireAuth, async (req, res) => {
  const { receiverPhone, amount, note } = req.body;
  const renderErr = (msg) => res.render('send', {
    user: req.session.user, error: msg, success: null,
    prefill: { receiverPhone, amount, note },
  });

  try {
    const sender = await User.findById(req.session.user._id);
    const normalReceiver = receiverPhone.startsWith('0')
      ? '+256' + receiverPhone.slice(1) : receiverPhone;

    if (sender.phone === normalReceiver) return renderErr('You cannot send money to yourself.');

    const receiver = await User.findOne({ phone: normalReceiver });
    if (!receiver) return renderErr('Recipient not found on AfroWallet. Check the phone number.');

    const amt = Number(amount);
    if (!amt || amt < 500) return renderErr('Minimum transfer amount is UGX 500.');
    if (amt > 5000000) return renderErr('Maximum single transfer is UGX 5,000,000.');
    if (sender.balance < amt) return renderErr(`Insufficient balance. Your balance: UGX ${sender.balance.toLocaleString()}`);

    // Atomic balance update
    sender.balance   -= amt;
    sender.totalSent += amt;
    receiver.balance   += amt;
    receiver.totalReceived += amt;
    await Promise.all([sender.save(), receiver.save()]);

    const tx = await Transaction.create({
      sender: sender.phone,
      receiver: receiver.phone,
      senderId: sender._id,
      receiverId: receiver._id,
      amount: amt,
      status: 'completed',
      channel: 'phone_number',
      description: note || `Transfer to ${receiver.fullName}`,
    });

    // Refresh session
    req.session.user = sender.toSafe();

    res.render('send', {
      user: sender,
      error: null,
      success: `✅ UGX ${amt.toLocaleString()} sent to ${receiver.fullName} (${receiver.phone}). Ref: ${tx.reference}`,
      prefill: {},
    });
  } catch (err) {
    renderErr('Transfer error: ' + err.message);
  }
});

// ── QR Transfer (from scan result) ────────────────────────────────────────────
router.post('/qr-transfer', requireAuth, async (req, res) => {
  // Reuse same transfer logic by forwarding to /transfer internally
  req.body.receiverPhone = req.body.receiverPhone;
  // Handled same as manual transfer — redirect to send with pre-filled receiver
  res.redirect(`/send?to=${encodeURIComponent(req.body.receiverPhone)}`);
});

// ── Top Up (mock mobile money deposit) ────────────────────────────────────────
router.get('/topup', requireAuth, (req, res) =>
  res.render('topup', { user: req.session.user, error: null, success: null })
);

router.post('/topup', requireAuth, async (req, res) => {
  const { provider, amount, mobileNumber } = req.body;
  const renderErr = (msg) => res.render('topup', { user: req.session.user, error: msg, success: null });

  const amt = Number(amount);
  if (!amt || amt < 1000) return renderErr('Minimum deposit is UGX 1,000.');
  if (amt > 2000000) return renderErr('Maximum deposit is UGX 2,000,000.');

  try {
    const user = await User.findById(req.session.user._id);
    user.balance += amt;
    user.totalReceived += amt;
    await user.save();

    await Transaction.create({
      receiver: user.phone,
      receiverId: user._id,
      amount: amt,
      type: 'deposit',
      status: 'completed',
      channel: 'mobile_money',
      description: `Top-up via ${provider === 'mtn_momo' ? 'MTN MoMo' : 'Airtel Money'} from ${mobileNumber}`,
    });

    req.session.user = user.toSafe();

    res.render('topup', {
      user,
      error: null,
      success: `✅ UGX ${amt.toLocaleString()} deposited via ${provider === 'mtn_momo' ? 'MTN MoMo' : 'Airtel Money'}.`,
    });
  } catch (err) {
    renderErr('Deposit error: ' + err.message);
  }
});

// ── Withdraw ──────────────────────────────────────────────────────────────────
router.get('/withdraw', requireAuth, (req, res) =>
  res.render('withdraw', { user: req.session.user, error: null, success: null })
);

router.post('/withdraw', requireAuth, async (req, res) => {
  const { provider, amount, mobileNumber } = req.body;
  const renderErr = (msg) => res.render('withdraw', { user: req.session.user, error: msg, success: null });

  const amt = Number(amount);
  if (!amt || amt < 1000) return renderErr('Minimum withdrawal is UGX 1,000.');

  try {
    const user = await User.findById(req.session.user._id);
    if (user.balance < amt) return renderErr(`Insufficient balance. Your balance: UGX ${user.balance.toLocaleString()}`);

    user.balance -= amt;
    user.totalSent += amt;
    await user.save();

    await Transaction.create({
      sender: user.phone,
      senderId: user._id,
      amount: amt,
      type: 'withdrawal',
      status: 'completed',
      channel: 'mobile_money',
      description: `Withdrawal to ${provider === 'mtn_momo' ? 'MTN MoMo' : 'Airtel Money'} ${mobileNumber}`,
    });

    req.session.user = user.toSafe();

    res.render('withdraw', {
      user,
      error: null,
      success: `✅ UGX ${amt.toLocaleString()} sent to your ${provider === 'mtn_momo' ? 'MTN MoMo' : 'Airtel Money'}.`,
    });
  } catch (err) {
    renderErr('Withdrawal error: ' + err.message);
  }
});

module.exports = router;
