# Mobitron

Mobitron is a Doha technology platform with distinct customer journeys for
devices and accessories, repair services, and business technology projects. It
combines the public storefront with repair tracking, admin lead assignment,
technician assigned-job views, SEO repair pages, and Supabase-ready data
interfaces.

Production is served from [mobitron.in](https://mobitron.in) as a Hostinger
Next.js Web App. Hostinger is connected to the private GitHub repository and
automatically deploys every push to `main`; ZIP uploads are no longer part of
the release flow. See [OPERATIONS.md](./OPERATIONS.md) for the current hosting
topology, release procedure, environment requirements, and production checks.

## Run Locally

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`.

Useful routes:

- `/` - public mobile-first service entry
- `/shop` - new devices, certified pre-owned devices, and accessories
- `/services` - supported devices and common repairs
- `/business` - procurement and business technology project entry
- `/how-it-works` - quote-first repair process
- `/book` - guided repair request
- `/track` - customer status-link entry
- `/admin` - protected admin dashboard
- `/technician` - protected technician assigned-jobs portal
- `/login` - Supabase Auth staff login
- `/status/:token` - private customer status link
- `/doha/mobile/apple/iphone-17/screen-repair` - sample SEO page

## Current MVP Behavior

Public customer requests submit through the guided `/book` route and API
routes. With Supabase configured,
requests, photo storage paths, timeline events, and warranty records are written
server-side. Without Supabase credentials, requests use an in-memory server
fallback for local prototype review only. Staff dashboards require Supabase Auth
users with matching `profiles.role` values. Technician access is scoped to the
authenticated technician record and its assigned jobs. Quotes remain pending
until the customer approves them from the private status link.

## Supabase Setup

1. Copy `.env.example` to `.env.local`.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   server-only `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Create authenticated admin and technician users.
5. Add rows to `profiles` and `technicians` for role-based access.

For an existing database, review and apply the checked-in files under
`supabase/migrations/` in order before deploying application code that depends
on them. Never apply migrations from an unreviewed local checkout.

All three variables must be configured together. A completely unconfigured
development or test run uses volatile in-memory storage for local prototype
review only; partial configuration is rejected. Production requires persistent
Supabase configuration and returns `503` for customer mutations when it is
missing, so the app never issues a tracking token for data that will be lost on
restart.

`SUPABASE_SERVICE_ROLE_KEY` is server-only and bypasses Row Level Security. Do
not expose it in browser code or prefix it with `NEXT_PUBLIC_`.

The code includes Supabase browser/server clients, protected staff routes,
server-side request persistence, bounded request-linked photo uploads, short-lived
signed photo links for authorized staff, atomic single-batch photo attachment with
losing-upload cleanup, session-refresh proxy handling, and RLS
policies for catalog, lead, photo, technician, timeline, and warranty data.

## Verification

```bash
npm test
npm run lint
npx tsc --noEmit
npm run build -- --webpack
git diff --check
```
