const router = require('express').Router();
const User   = require('../models/User');
const { requireAuth } = require('../middleware/auth');

router.get('/wallet', requireAuth, async (req, res) => {
  const user = await User.findById(req.session.user._id);
  res.render('wallet', { user, success: req.query.msg || null, error: null });
});

router.post('/wallet/link', requireAuth, async (req, res) => {
  const { provider, number } = req.body;
  try {
    const user = await User.findById(req.session.user._id);
    const already = user.linkedAccounts.some(a => a.number === number);
    if (already) return res.redirect('/wallet?msg=Account+already+linked');
    user.linkedAccounts.push({ provider, number });
    await user.save();
    req.session.user = user.toSafe();
    res.redirect('/wallet?msg=Account+linked+successfully');
  } catch (err) {
    const user = await User.findById(req.session.user._id);
    res.render('wallet', { user, success: null, error: err.message });
  }
});

module.exports = router;
