const router      = require('express').Router();
const Transaction = require('../models/Transaction');
const { requireAuth } = require('../middleware/auth');

router.get('/transactions', requireAuth, async (req, res) => {
  const { filter = 'all', period = 'all' } = req.query;
  const phone = req.session.user.phone;

  let dateFilter = {};
  const now = new Date();
  if (period === 'today') {
    dateFilter = { createdAt: { $gte: new Date(now.setHours(0,0,0,0)) } };
  } else if (period === 'week') {
    dateFilter = { createdAt: { $gte: new Date(Date.now() - 7*24*60*60*1000) } };
  } else if (period === 'month') {
    dateFilter = { createdAt: { $gte: new Date(now.getFullYear(), now.getMonth(), 1) } };
  }

  let baseQuery = { $or: [{ sender: phone }, { receiver: phone }], ...dateFilter };
  if (filter === 'sent')     baseQuery = { sender: phone, ...dateFilter };
  if (filter === 'received') baseQuery = { receiver: phone, ...dateFilter };

  const transactions = await Transaction.find(baseQuery).sort({ createdAt: -1 });

  const txWithType = transactions.map(t => ({
    ...t.toObject(),
    direction: t.sender === phone ? 'sent' : 'received',
  }));

  res.render('transactions', {
    user: req.session.user,
    transactions: txWithType,
    filter,
    period,
  });
});

module.exports = router;
