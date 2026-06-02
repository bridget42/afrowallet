# AfroWallet Uganda

A full-stack QR-based mobile money transfer application for Uganda, built with **Node.js + Express + MongoDB** (backend web app) and **React Native + Expo** (mobile app).

---

## Project Structure

```
afrowallet/
├── backend/               ← Express web app (runs in browser)
│   ├── server.js          ← Entry point
│   ├── models/            ← MongoDB schemas
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   ├── OTP.js
│   │   └── QRToken.js
│   ├── routes/            ← All HTTP routes
│   │   ├── authRoutes.js        (register, login, OTP, forgot)
│   │   ├── dashboardRoutes.js   (home, QR, scan, settings)
│   │   ├── paymentRoutes.js     (transfer, topup, withdraw)
│   │   ├── transactionRoutes.js (history + filters)
│   │   └── walletRoutes.js      (wallet, link accounts)
│   ├── middleware/
│   │   └── auth.js        ← requireAuth, redirectIfAuth
│   ├── views/             ← EJS templates
│   │   ├── index.ejs      (landing page)
│   │   ├── login.ejs
│   │   ├── register.ejs
│   │   ├── otp.ejs
│   │   ├── dashboard.ejs
│   │   ├── send.ejs
│   │   ├── myqr.ejs
│   │   ├── scan.ejs
│   │   ├── topup.ejs
│   │   ├── withdraw.ejs
│   │   ├── transactions.ejs
│   │   ├── wallet.ejs
│   │   ├── settings.ejs
│   │   └── forgot.ejs
│   └── public/
│       ├── css/style.css  ← Full UI stylesheet
│       └── js/app.js      ← Client-side JS
│
└── mobile-app/            ← React Native + Expo app
    ├── App.js
    └── src/
        ├── screens/
        │   ├── auth/      (Splash, Login, Register, OTP, Forgot)
        │   └── main/      (Home, Send, Scan, MyQR, History, Wallet,
        │                   TopUp, Withdraw, Settings, ConfirmSend, Success)
        ├── navigation/    (Root, Auth, Main navigators)
        ├── context/       (AuthContext)
        ├── services/      (API layer)
        ├── components/    (UI components)
        └── utils/         (theme, helpers)
```

---

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Expo CLI (`npm install -g expo-cli`)
- Android/iOS emulator or Expo Go app

---

### 1. Backend Setup

```bash
cd backend
cp .env.example .env 
npm install
npm run dev                 # Starts on http://localhost:3000
```

Open **http://localhost:3000** in your browser to use the web app.

> **OTP codes** print to your terminal in development mode — no SMS service needed to test.

---

### 2. Mobile App Setup

```bash
cd mobile-app
npm install
npx expo start              # Opens Expo dev tools
```

Then scan the QR code with **Expo Go** on your phone, or press `a` for Android / `i` for iOS emulator.

**Important:** In `src/services/api.js`, update `BASE_URL` for your machine:
- Android emulator: `http://10.0.2.2:3000`
- iOS simulator: `http://localhost:3000`
- Real device: `http://YOUR_LOCAL_IP:3000`

---

##  App Flow (User Journey)

```
Landing Page
    ↓
Register (name, phone, password, NID)
    ↓
OTP Verification (6-digit code — check terminal)
    ↓
Dashboard (balance, quick actions, recent transactions)
    ├── Send Money → select contact → enter amount → confirm PIN → success
    ├── Scan QR   → camera scan → enter amount → confirm → success
    ├── My QR     → show personal QR code → share/download
    ├── Top Up    → MTN MoMo / Airtel Money → amount → deposit
    ├── Withdraw  → MTN MoMo / Airtel Money → amount → cash out
    ├── History   → all transactions with filters (sent/received, today/week/month)
    ├── Wallet    → balance + linked accounts + account stats
    └── Settings  → profile, change password, compliance, sign out
```

## Key Technical Decisions

### Backend (Web App)
| Choice | Why |
|--------|-----|
| **Express + EJS** | Server-rendered, works without a React SPA build step — great for fast iteration |
| **MongoDB sessions** | Sessions persist across restarts via `connect-mongo` |
| **bcrypt (12 rounds)** | Industry-standard password hashing |
| **OTP via console** | No SMS cost during development; swap in Africa's Talking for production |

### Mobile App
| Choice | Why |
|--------|-----|
| **React Native + Expo** | Cross-platform (Android + iOS) with fast reload |
| **expo-camera** | QR scanning built-in for Expo-managed workflow |
| **expo-secure-store** | Encrypted JWT storage (better than AsyncStorage for tokens) |
| **Bottom tab + native stack** | Industry-standard fintech navigation pattern |

---

##  Payment Flow (Transfer Logic)

```
User A (sender)          Server              User B (receiver)
     |                      |                       |
     |── POST /transfer ──► |                       |
     |   {receiverPhone,    |                       |
     |    amount, note}     |                       |
     |                      |── find sender ───────►|
     |                      |── find receiver ──────|
     |                      |── check balance       |
     |                      |── sender.balance -= amt
     |                      |── receiver.balance += amt
     |                      |── save both atomically
     |                      |── create Transaction  |
     |◄── success + ref ────|                       |
```

---

## Security Features

- ✅ Passwords hashed with bcrypt (12 salt rounds)
- ✅ OTP required at every login (2-factor)
- ✅ Sessions stored server-side in MongoDB (not client cookies)
- ✅ `httpOnly` session cookies (XSS-safe)
- ✅ Helmet.js HTTP security headers
- ✅ Route-level `requireAuth` middleware
- ✅ Input validation on all forms
- ✅ Minimum/maximum transfer limits enforced server-side
- ✅ Self-transfer prevention
- ✅ JWT stored in `expo-secure-store` (encrypted, not AsyncStorage)

---

##  Connecting Real Mobile Money APIs

### MTN MoMo (Uganda)
1. Sign up at https://momodeveloper.mtn.com
2. Create a collection subscription (for deposits)
3. Create a disbursement subscription (for withdrawals)
4. Add keys to `.env`: `MTN_MOMO_COLLECTION_KEY`, `MTN_MOMO_DISBURSEMENT_KEY`
5. In `paymentRoutes.js`, replace the mock deposit/withdraw logic with MTN API calls

### Airtel Money (Uganda)
1. Register at https://developers.airtel.africa
2. Obtain `AIRTEL_CLIENT_ID` and `AIRTEL_CLIENT_SECRET`
3. Add to `.env` and update the payment routes

### SMS OTP (Africa's Talking)
1. Sign up at https://africastalking.com
2. Add `AFRICAS_TALKING_API_KEY` and `AFRICAS_TALKING_USERNAME` to `.env`
3. Uncomment the SMS sending code in `authRoutes.js`

---

##  Production Deployment

### Backend
```bash
# 1. Push to GitHub
# 2. Connect repo to Render
# 3. Set environment variables in Render dashboard
# 4. Deploy — auto-detects Node.js
```

### Mobile App
```bash
cd mobile-app
npx expo build:android    # Generates APK / AAB
npx expo build:ios        # Requires Apple developer account
# Or use EAS Build:
npx eas build --platform android
```

---

##  Planned Future Features

- [ ] NFC tap payments
- [ ] Merchant dashboard + QR generator
- [ ] Push notifications (Expo Notifications + FCM)
- [ ] Biometric (fingerprint/Face ID) login
- [ ] International remittance (WorldRemit integration)
- [ ] Utility bill payments (UMEME, NWSC, DStv)
- [ ] School fees payment
- [ ] AI fraud detection
- [ ] Savings goals
- [ ] Multi-language (Luganda, Swahili)

---

