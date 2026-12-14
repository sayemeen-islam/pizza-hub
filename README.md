# PizzaHub — Client

PizzaHub is a pizza ordering & delivery marketplace with three roles:

- **Customer** — browse approved menu items, search/filter/sort, order, track status timeline, cancel pending orders.
- **Vendor** — restaurant profile, menu items (ImgBB images, admin approval), order management, Free (3 active items) / Premium (Stripe) subscription.
- **Admin** — users, menu-item approvals, transactions, platform statistics.

## Tech stack

- Next.js 16 (App Router, JavaScript/JSX), React 19, Tailwind CSS v4
- Better Auth (email/password + Google OAuth, JWT plugin for the Express API)
- Framer Motion (homepage reveals), Lucide icons, Sonner toasts
- Express backend (separate repo) + MongoDB + Stripe Checkout + ImgBB

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm start
npm run lint
```

The Express server must also be running (`pizza-hub-server`, port 8000). See the server README.

## Environment variables (client `.env`)

```
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=
NEXT_PUBLIC_SERVER_URL=http://localhost:8000
MONGODB_URI=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
NEXT_PUBLIC_IMGBB_API_KEY=
```

Notes:

- In production set `BETTER_AUTH_URL` to the deployed client URL **with scheme and no trailing comment**, and `NEXT_PUBLIC_SERVER_URL` to the deployed server URL (no localhost).
- `NEXT_PUBLIC_IMGBB_API_KEY` is used browser-side by design (mentor's direct-upload setup): vendor menu/profile images upload straight to `https://api.imgbb.com/1/upload`. It is visible in the browser bundle — use a key you are comfortable exposing, or rotate it.

## How auth + API protection works

1. Better Auth (in `src/lib/auth.js`) owns sessions; the **JWT plugin** (`jwt()`, issuer/audience = `BETTER_AUTH_URL`, 15-min tokens) exposes `GET /api/auth/token` and `GET /api/auth/jwks`.
2. `src/lib/api.js` fetches a short-lived JWT (cookie credentials) and sends it as `Authorization: Bearer …` to the Express server.
3. Express `verifyToken` verifies signature via the remote JWKS, checks issuer/audience + expiry, loads the user from MongoDB (`user` collection), then `verifyCustomer` / `verifyVendor` / `verifyAdmin` enforce roles (401 unauthenticated, 403 wrong role). Ownership is checked per resource on the backend — never trust client-supplied IDs/roles/prices.
4. Public registration allows only `customer` / `vendor`; a Better Auth `databaseHooks.user.create.before` hook sanitizes any other role (e.g. `admin`) to `customer` and forces `subscriptionPlan: "free"`.
5. Frontend dashboards are additionally guarded (`RoleGuard`): unauthenticated → Sign In with return path; wrong role → own dashboard. Backend checks remain authoritative.

## Advanced search & sorting challenge

`GET /api/menu-items` (Express + MongoDB) supports:

```
?search=pizza&category=Classic%20Pizzas&location=Dhaka&minPrice=5&maxPrice=20&sortBy=price&order=asc&page=1&limit=12
```

Filtering (regex on item name/location, exact category), price range, sorting (`price`, `name`, `newest`) and pagination all run in MongoDB; the response includes `pagination: { page, limit, total, totalPages }`. The Browse page debounces search, syncs filters to the URL, and only ever receives `status: "approved"` + available items.

## Stripe Premium flow (no webhook, per mentor guidance)

1. Vendor clicks **Upgrade to Premium** → `POST /api/stripe/create-checkout-session` (Express, vendor-only, rejects already-premium).
2. Server creates a Checkout Session for the configured Price ID (`price_1UmZ8gCbPBQdlhLAu3Hndnhc` by default; override with server env `STRIPE_PRICE_ID`), mode derived from the price type, metadata carries the authenticated `vendorId`.
3. Stripe redirects to `/dashboard/vendor/subscription?session_id=…&status=success`.
4. The page calls `POST /api/stripe/verify-success`; the **server** re-retrieves the session from Stripe, confirms `metadata.vendorId` matches the caller and payment is complete, then (idempotently, keyed on `stripeSessionId`) writes a `transactions` record and sets the user `subscriptionPlan: "premium"` + `subscriptionExpiresAt`. The client never sets Premium itself. Cancelled checkouts never activate anything.

Test payment: use Stripe test card `4242 4242 4242 4242`, any future expiry/CVC.

## Admin account

Register normally, then promote in MongoDB:

```js
db.getSiblingDB("PizzaHub").user.updateOne(
  { email: "you@example.com" },
  { $set: { role: "admin" } }
)
```

(Better Auth's Mongo adapter uses the singular `user` collection.) Sign out/in; you will land on `/dashboard/admin`.

## Optional features implemented

1. **Dark/Light mode** — toggle in the navbar, persisted to `localStorage`, respects OS preference on first visit.
2. **Order status timeline** — on Customer → My Orders → Details (shows only stored states: placed → accepted, or rejected/cancelled).

## Deployment

Client on Vercel: set all client env vars above (production URLs). Server on Vercel (see server repo) with `CLIENT_URL` = deployed client URL and the same `STRIPE_PRICE_ID` / `STRIPE_SECRET_KEY`. Google OAuth redirect URI must include `https://<your-domain>/api/auth/callback/google`. After deploying, verify: refresh on a dashboard route keeps you signed in, no localhost API calls, Stripe checkout completes and Premium activates without re-login.

## Demo Credentials (public demo accounts, not real users)

All seven accounts share one demo password: **`PizzaHub@Demo123`**

| Name | Email | Role | Business / Plan |
|---|---|---|---|
| PizzaHub Admin | admin@pizzahub.demo | admin | — |
| Tanvir Hasan | tanvir@pizzahub.demo | vendor | Dhaka Pizza House (Dhanmondi) · **Premium** |
| Arif Rahman | arif@pizzahub.demo | vendor | Italian Oven BD (Banani) · Free |
| Nusrat Ahmed | nusrat.vendor@pizzahub.demo | vendor | Oven & Crust (Uttara) · Free |
| Rahim Ahmed | rahim@pizzahub.demo | customer | — |
| Nusrat Jahan | nusrat.customer@pizzahub.demo | customer | — |
| Samiul Islam | samiul@pizzahub.demo | customer | — |

Sign in at `/sign-in` — you land on your role's dashboard (`/dashboard/admin`, `/vendor`, `/customer`). The seed data includes approved/pending/rejected/inactive menu items, orders in every status (pending/accepted/rejected/cancelled), and one clearly-labelled **pending** demo transaction record (`source: "demo-seed"`) — no verified Stripe payment was fabricated; Tanvir's Premium is a seeded demo state, not a Stripe purchase.

### (Re)creating demo accounts

```bash
# from pizza-hub/, with .env present (MONGODB_URI etc.)
node --env-file=.env scripts/seed-demo.mjs
```

The script signs accounts up through the existing Better Auth flow (Better Auth generates the password hashes), then applies the admin role and vendor plan fields server-side. It is idempotent: rerunning preserves existing passwords/names and skips existing items/orders. Optional: `SEED_DEMO_PASSWORD`, `SEED_DATABASE_NAME` (default `PizzaHub`); seeding is refused under `NODE_ENV=production` unless `SEED_ALLOW_PRODUCTION=true`.

> These credentials are intentionally public for evaluation. Change the password or delete the accounts before any real deployment.

## Repository links

- Client: this repo (`pizza-hub`)
- Server: `pizza-hub-server` (Express) sibling repo

_Live links: fill in after deployment._
