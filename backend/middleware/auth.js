const requireAuth = (req, res, next) => {
  if (!req.session.user) {
    req.session.returnTo = req.originalUrl;
    return res.redirect('/login?msg=Please+log+in+first');
  }
  next();
};

const redirectIfAuth = (req, res, next) => {
  if (req.session.user) return res.redirect('/dashboard');
  next();
};

module.exports = { requireAuth, redirectIfAuth };
