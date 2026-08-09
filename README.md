# SplitWave

Split expenses. Stay balanced. Keep friendships simple.

SplitWave is a full-stack expense-splitting app (an original take on the
Splitwise concept — own branding, own UI, own codebase). It supports
groups, flexible expense splitting, a debt-simplification balance engine,
mock/real settlements, activity feeds, and spending analytics.

## Tech stack

- **Frontend:** React 18 + Vite, JavaScript, Tailwind CSS, React Router,
  Zustand, Axios, React Hook Form, Framer Motion, Recharts, Lucide icons,
  Sonner toasts.
- **Backend:** Node.js + Express, JavaScript, REST API, JWT auth, Google
  OAuth (`google-auth-library`), Mongoose/MongoDB.
- **Payments:** Pluggable `PaymentService` — defaults to a simulated
  in-app flow (`MockPaymentService`); drop in real `RAZORPAY_KEY_ID` /
  `RAZORPAY_KEY_SECRET` env vars to switch to `RazorpayPaymentService`
  with zero API/data-model changes.

## Folder structure

```
root/
  client/            React app (Vite)
    src/
      components/    Reusable UI, feature components (Groups, Expenses, ...)
      pages/          Route-level pages
      layouts/        AppLayout (sidebar + topbar + mobile nav)
      context/        Zustand stores (auth, theme)
      services/       Axios API clients
      routes/         Route guards
      utils/          Client-side money formatting
  server/             Express API
    controllers/      Route handlers
    models/            Mongoose schemas
    routes/             Express routers
    middleware/         auth, group-access, validation, error handling
    services/            splitEngine, balanceEngine, paymentService, activityService
    validators/          express-validator rule sets
    utils/                money.js (integer minor-unit math), jwt, seed script
  README.md
```

## Why this app is safe with money

All currency math happens in **integer minor units** (paise for INR, cents
for USD/EUR/GBP) — never floating point. `server/utils/money.js` converts
decimal input to minor units at the API boundary; `server/services/splitEngine.js`
guarantees every split (`equal` / `exact` / `percentage` / `shares`) sums
**exactly** back to the expense total, distributing any rounding remainder
deterministically. `server/services/balanceEngine.js` computes net balances
per member and a debt-simplification (`simplifyDebts`) that produces the
minimum number of settlement transactions — this was verified against the
spec's worked example (A paid 3000, B paid 1500, C paid 500 → B owes A 600,
C owes A 400) and produces the exact expected result.

## Getting started

### 1. Prerequisites
- Node.js 18+
- A MongoDB instance (local `mongod`, Docker, or MongoDB Atlas)

### 2. Backend

```bash
cd server
cp .env.example .env
# edit .env: set MONGO_URI, JWT_SECRET at minimum
npm install
npm run seed     # optional — creates a demo group + 5 demo users
npm run dev       # http://localhost:5000
```

Demo login after seeding: `ankit@splitwave.demo` / `Demo1234`
(also `kavya@`, `rahul@`, `priya@`, `arjun@splitwave.demo`).

### 3. Frontend

```bash
cd client
cp .env.example .env
# edit .env: set VITE_API_URL (defaults to http://localhost:5000/api)
npm install
npm run dev       # http://localhost:5173
```

### 4. Google OAuth (optional)

1. Create an OAuth 2.0 Client ID at https://console.cloud.google.com
   (Application type: Web application).
2. Add `http://localhost:5173` to Authorized JavaScript origins.
3. Put the client ID in **both** `server/.env` (`GOOGLE_CLIENT_ID`,
   `GOOGLE_CLIENT_SECRET`) and `client/.env` (`VITE_GOOGLE_CLIENT_ID`).
4. Without this configured, the "Continue with Google" button is disabled
   with an explanatory tooltip — email/password auth always works.

### 5. Real payments (optional)

Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env`. The
settlement flow will automatically switch from the simulated payment
animation to real Razorpay order creation + signature verification
(`server/services/paymentService.js`). Until then, all "payments" are
clearly simulated and recorded as such — the app never claims real money
moved without a configured gateway.

## API overview

All endpoints are prefixed `/api`. Full route list in `server/routes/*.js`.

| Area | Routes |
|---|---|
| Auth | `POST /auth/register`, `/login`, `/google`, `GET /auth/me`, `POST /auth/logout`, `/auth/forgot-password`, `/auth/reset-password` |
| Groups | `GET/POST /groups`, `GET/PUT/DELETE /groups/:id`, `/groups/:id/members`, `/groups/:id/invitations` |
| Expenses | `GET/POST /groups/:id/expenses`, `GET/PUT/DELETE /expenses/:id` |
| Balances | `GET /groups/:id/balances`, `GET /balances` (cross-group) |
| Payments | `GET/POST /groups/:id/payments` |
| Activity | `GET /groups/:id/activity`, `GET /activity` (cross-group) |
| Analytics | `GET /groups/:id/analytics` |
| Friends | `GET/POST /friends`, `/friends/requests`, `/friends/:id/profile` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read` |
| Invitations | `GET /invitations/:token`, `/invitations/:token/join` |

Every group-scoped route runs through `requireGroupMember` middleware,
which loads the group by id and 403s if the authenticated user isn't a
member — so editing an id in the URL can't expose another user's data.

## Known limitations / what's stubbed for a first pass

- Real-time sync (Socket.IO) is **not wired up**, but the backend is
  structured so group mutations (`activityService.logActivity`) are a
  natural place to emit socket events without rewriting anything.
- Cloudinary image upload and Nodemailer email delivery are referenced in
  `.env.example` but not implemented — profile/group images currently
  accept a URL string, and password-reset returns a debug token in
  non-production mode instead of emailing it.
- The frontend's global search (⌘K) is a visual placeholder — wire it up
  to a `/search` endpoint if you need it fully functional.
- No automated test suite is included; the calculation engine
  (`splitEngine.js`, `balanceEngine.js`, `money.js`) is the highest-value
  place to add unit tests since it's pure and side-effect free.

## Deployment notes

- **Frontend:** `npm run build` in `client/` → deploy `dist/` to Vercel/Netlify.
  Set `VITE_API_URL` to your deployed API's `/api` base.
- **Backend:** Deploy `server/` to Render/Railway/Fly. Set all `server/.env`
  vars in the platform's environment settings, plus `CLIENT_URL` to your
  deployed frontend origin (used for CORS + invite links).
- **Database:** MongoDB Atlas connection string in `MONGO_URI`.
