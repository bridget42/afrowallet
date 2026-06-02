require('dotenv').config();
const express    = require('express');
const mongoose   = require('mongoose');
const session    = require('express-session');
const MongoStore = require('connect-mongo');
const helmet     = require('helmet');
const morgan     = require('morgan');
const path       = require('path');

const authRoutes        = require('./routes/authRoutes');
const dashboardRoutes   = require('./routes/dashboardRoutes');
const paymentRoutes     = require('./routes/paymentRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const walletRoutes      = require('./routes/walletRoutes');

const app = express();

// ── Connect MongoDB 
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => { console.error('MongoDB error:', err.message); process.exit(1); });

// ── View engine 
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ── Middleware 
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── Sessions 
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGODB_URI }),
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
  },
}));

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// ── Routes 
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/', paymentRoutes);
app.use('/', transactionRoutes);
app.use('/', walletRoutes);

app.use((req, res) => res.status(404).render('404'));
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { message: err.message });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`AfroWallet running → http://localhost:${PORT}`)
);
