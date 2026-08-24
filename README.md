# Control Deck — Admin Dashboard Application (Project 4)

A MERN-stack admin dashboard built to match the capstone brief: **role-based access,
data visualization, secure backend APIs.**

## Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS, Recharts, lucide-react
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Auth:** JWT (7-day expiry), bcrypt password hashing (12 rounds)
- **Security:** Helmet, CORS allow-list, rate limiting (global + tighter on auth),
  express-validator input validation, body size cap, no password ever serialized in
  API responses

## Architecture

```
admin-dashboard/
├── backend/
│   ├── config/        db connection + seed script
│   ├── models/        User, Item, ActivityLog (Mongoose schemas)
│   ├── middleware/     protect (JWT) + authorize (role gate)
│   ├── routes/         auth, users, items, stats
│   └── server.js
└── frontend/
    └── src/
        ├── api/         axios client with token interceptor
        ├── context/      AuthContext (session state)
        ├── components/    Layout (nav shell), ProtectedRoute (role gate)
        └── pages/         Login, Overview, Items, Users, ActivityLog
```

### Role model

| Role     | View data | Create/edit items | Delete items | Manage users | View audit log |
|----------|:---------:|:------------------:|:-------------:|:-------------:|:---------------:|
| viewer   | ✅        | ❌                  | ❌            | ❌            | ❌               |
| manager  | ✅        | ✅                  | ❌            | ❌            | ✅               |
| admin    | ✅        | ✅                  | ✅            | ✅            | ✅               |

Enforcement happens **on the backend** (`authorize()` middleware on every mutating
route) — the frontend just hides UI it can't use. This is the detail interviewers
usually probe: never trust a hidden button as your only security control.

## Running it locally

### 1. Backend

```bash
cd backend
cp .env.example .env      # set MONGO_URI and a real JWT_SECRET
npm install
npm run seed               # creates 3 demo users + 24 sample items
npm run dev                # http://localhost:5000
```

Demo accounts created by the seed script:

| Email                 | Password       | Role    |
|------------------------|----------------|---------|
| admin@example.com      | Admin@12345    | admin   |
| manager@example.com    | Manager@12345  | manager |
| viewer@example.com     | Viewer@12345   | viewer  |

### 2. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## API surface

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me                (auth required)

GET    /api/users                  (admin)
PATCH  /api/users/:id/role         (admin)
PATCH  /api/users/:id/status       (admin)

GET    /api/items                  (any authenticated role)
POST   /api/items                  (admin, manager)
PUT    /api/items/:id              (admin, manager)
DELETE /api/items/:id              (admin)

GET    /api/stats/overview
GET    /api/stats/revenue-by-category
GET    /api/stats/revenue-trend
GET    /api/stats/recent-activity  (backs the audit log page)
```

## What makes this "placement-ready" rather than a toy CRUD app

- **Least-privilege enforcement at the API layer**, not just hidden buttons.
- **Audit trail** (`ActivityLog`) — every login, role change, and item mutation is
  recorded with who/what/when, a common enterprise requirement.
- **Password hygiene**: bcrypt with 12 salt rounds, password field excluded by
  default (`select: false`) and stripped from `toJSON`, so a stray `find()` can't
  leak hashes.
- **Rate limiting on auth routes** specifically, to blunt credential stuffing,
  separate from the general API limiter.
- **Aggregation pipelines** (`$group`, `$project`) for the chart endpoints instead
  of pulling raw documents and reducing in JS — this is the kind of thing that comes
  up in a backend interview.
- **Self-protection guards**: an admin can't demote or deactivate their own account
  by accident (checked both fields and reflected in the UI).

## Natural extensions (good talking points if asked "what would you add next")

- Refresh tokens + short-lived access tokens instead of a single 7-day JWT
- Pagination/virtualization on the Inventory table for large datasets
- WebSocket or polling for live KPI updates instead of load-on-mount
- CSV export on Inventory and Activity Log
- 2FA for admin accounts
