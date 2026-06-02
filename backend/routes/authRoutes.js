const router  = require('express').Router();
const QRCode  = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const User    = require('../models/User');
const OTP     = require('../models/OTP');
const { redirectIfAuth } = require('../middleware/auth');

// ── Landing page 
router.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  res.render('index');
});

// ── Register 
router.get('/register', redirectIfAuth, (req, res) =>
  res.render('register', { error: null, values: {} })
);

router.post('/register', redirectIfAuth, async (req, res) => {
  const { fullName, phone, email, password, confirmPassword, nationalId } = req.body;

  // Validate
  const errors = [];
  if (!fullName || fullName.trim().length < 3) errors.push('Full name must be at least 3 characters.');
  if (!phone || !/^(\+256|0)[0-9]{9}$/.test(phone.trim())) errors.push('Enter a valid Uganda phone number.');
  if (!password || password.length < 6) errors.push('Password must be at least 6 characters.');
  if (password !== confirmPassword) errors.push('Passwords do not match.');

  if (errors.length) {
    return res.render('register', { error: errors[0], values: req.body });
  }

  try {
    const normalPhone = phone.startsWith('0') ? '+256' + phone.slice(1) : phone;
    const existing = await User.findOne({ phone: normalPhone });
    if (existing) return res.render('register', { error: 'Phone number already registered.', values: req.body });

    const walletId = 'AW' + uuidv4().replace(/-/g,'').substring(0,8).toUpperCase();

    const user = await User.create({
      fullName: fullName.trim(),
      phone: normalPhone,
      email: email?.trim() || undefined,
      password,
      nationalId: nationalId?.trim() || undefined,
      walletId,
    });

    // Generate personal QR
    const qrPayload = JSON.stringify({ userId: user._id, walletId, phone: normalPhone, type: 'personal' });
    user.qrCode = await QRCode.toDataURL(qrPayload, { width: 300, color: { dark: '#1A56DB' } });
    await user.save();

    // Send (fake) OTP
    const rec = await OTP.create_( normalPhone, 'register');
    console.log(`[OTP] ${normalPhone} → ${rec.code}`);

    req.session.pendingPhone = normalPhone;
    req.session.otpPurpose   = 'register';
    res.redirect('/otp-verify');
  } catch (err) {
    res.render('register', { error: 'Registration failed: ' + err.message, values: req.body });
  }
});

// ── Login 
router.get('/login', redirectIfAuth, (req, res) =>
  res.render('login', { error: req.query.msg || null })
);

router.post('/login', redirectIfAuth, async (req, res) => {
  const { phone, password } = req.body;
  try {
    const normalPhone = phone.startsWith('0') ? '+256' + phone.slice(1) : phone;
    const user = await User.findOne({ phone: normalPhone }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.render('login', { error: 'Invalid phone number or password.' });
    }

    const rec = await OTP.create_(normalPhone, 'login');
    console.log(`[OTP] ${normalPhone} → ${rec.code}`);

    req.session.pendingPhone = normalPhone;
    req.session.otpPurpose   = 'login';
    res.redirect('/otp-verify');
  } catch (err) {
    res.render('login', { error: 'Login error: ' + err.message });
  }
});

// ── OTP Verify 
router.get('/otp-verify', (req, res) => {
  if (!req.session.pendingPhone) return res.redirect('/login');
  res.render('otp', { error: null, phone: req.session.pendingPhone });
});

router.post('/otp-verify', async (req, res) => {
  const phone   = req.session.pendingPhone;
  const purpose = req.session.otpPurpose;
  const code    = (req.body.d1||'') + (req.body.d2||'') + (req.body.d3||'') + (req.body.d4||'') + (req.body.d5||'') + (req.body.d6||'');

  if (!phone) return res.redirect('/login');

  const result = await OTP.verify_(phone, code.trim(), purpose);
  if (!result.ok) return res.render('otp', { error: result.reason, phone });

  const user = await User.findOne({ phone });
  req.session.user          = user.toSafe();
  delete req.session.pendingPhone;
  delete req.session.otpPurpose;

  const returnTo = req.session.returnTo || '/dashboard';
  delete req.session.returnTo;
  res.redirect(returnTo);
});

// ── Resend OTP 
router.post('/otp-resend', async (req, res) => {
  const phone   = req.session.pendingPhone;
  const purpose = req.session.otpPurpose;
  if (!phone) return res.redirect('/login');
  const rec = await OTP.create_(phone, purpose);
  console.log(`[OTP RESEND] ${phone} → ${rec.code}`);
  res.redirect('/otp-verify?msg=OTP+resent');
});

// ── Forgot / Reset PIN
router.get('/forgot-password', redirectIfAuth, (req, res) =>
  res.render('forgot', { error: null, step: 'phone' })
);

router.post('/forgot-password', redirectIfAuth, async (req, res) => {
  const { phone } = req.body;
  const normalPhone = phone.startsWith('0') ? '+256' + phone.slice(1) : phone;
  const user = await User.findOne({ phone: normalPhone });
  if (!user) return res.render('forgot', { error: 'Phone not registered.', step: 'phone' });
  const rec = await OTP.create_(normalPhone, 'reset');
  console.log(`[OTP RESET] ${normalPhone} → ${rec.code}`);
  req.session.resetPhone = normalPhone;
  res.render('forgot', { error: null, step: 'otp' });
});

router.post('/reset-password', redirectIfAuth, async (req, res) => {
  const { otp, newPassword, confirmPassword } = req.body;
  const phone = req.session.resetPhone;
  if (!phone) return res.redirect('/forgot-password');

  const result = await OTP.verify_(phone, otp, 'reset');
  if (!result.ok) return res.render('forgot', { error: result.reason, step: 'otp' });

  if (!newPassword || newPassword.length < 6) return res.render('forgot', { error: 'Password too short.', step: 'new' });
  if (newPassword !== confirmPassword) return res.render('forgot', { error: 'Passwords do not match.', step: 'new' });

  const user = await User.findOne({ phone }).select('+password');
  user.password = newPassword;
  await user.save();
  delete req.session.resetPhone;
  res.redirect('/login?msg=Password+reset+successfully');
});

// ── Logout 
router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

module.exports = router;
