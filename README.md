# PizzaHub — Client

## 1. Project Name and Description

**PizzaHub** is a pizza ordering and delivery marketplace where customers order from local vendor kitchens, vendors manage menus and orders, and admins oversee the platform. This repository contains the Next.js frontend (UI, authentication pages, and role-based dashboards) for PizzaHub.

## 2. Important Features

- Public homepage with featured menu items, pizza categories, and brand sections
- Browse Menu with search, category/location/price filters, price sorting, and pagination
- Menu item details page with an order form (customers only)
- Sign In / Sign Up with email/password and Google (Better Auth); public roles: customer and vendor
- Customer dashboard: order overview, order history with status timeline, cancel pending orders, profile settings
- Vendor dashboard: restaurant profile, menu item CRUD with ImgBB image upload, incoming orders (accept/reject), Free/Premium subscription
- Admin dashboard: user management, menu item approvals, transactions, platform statistics
- Dark/light mode toggle (persisted in the browser)
- Toast notifications for success and error feedback

## 3. Technology Stack

Main npm packages (from `package.json`):

- `next` 16.5.1, `react` / `react-dom` 19.3.1
- `better-auth` ^1.7.30, `@better-auth/mongo-adapter` ^1.7.30
- `mongodb` ^7.10.0
- `framer-motion`, `lucide-react`, `sonner`
- `@radix-ui/react-alert-dialog`, `class-variance-authority`, `clsx`, `tailwind-merge`
- Dev: `tailwindcss` 4.3.3, `@tailwindcss/turbopack`, `eslint`, `eslint-config-next`

## 4. Installation Steps

```bash
git clone https://github.com/sayemeen-islam/pizza-hub.git
cd pizza-hub
npm install
```

Create a `.env` file in this directory with the variables listed in section 8. The Express server (`pizza-hub-server`) must also be running for API-backed features.

## 5. How to Run Locally

```bash
npm run dev     # development server (http://localhost:3000)
npm run build   # production build
npm run start   # serve the production build
npm run lint    # run ESLint
```

## 6. Live Website Link

https://pizza-hub-eight-iota.vercel.app

## 7. Client and Server Repository Links

- Client repository: https://github.com/sayemeen-islam/pizza-hub
- Server repository: https://github.com/sayemeen-islam/pizza-hub-server

## 8. Environment Variables

Create `.env` in this repository with these variable **names** (values are configured per environment and are not documented here):

```
BETTER_AUTH_URL=
BETTER_AUTH_SECRET=
NEXT_PUBLIC_SERVER_URL=
NEXT_PUBLIC_BETTER_AUTH_URL=
MONGODB_URI=
MONGODB_DB_NAME=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
NEXT_PUBLIC_IMGBB_API_KEY=
```

Notes:

- `BETTER_AUTH_SECRET` is required by the Better Auth framework.
- `NEXT_PUBLIC_BETTER_AUTH_URL` and `MONGODB_DB_NAME` are optional fallbacks (defaults are used when unset).
- `NEXT_PUBLIC_IMGBB_API_KEY` is used in the browser for direct ImgBB uploads, as configured for this project.
- Stripe secret keys are server-side only and belong in the server repository — this client does not use Stripe secret variables.
- In production, point `BETTER_AUTH_URL` at the deployed client URL (including scheme) and `NEXT_PUBLIC_SERVER_URL` at the deployed server URL.
