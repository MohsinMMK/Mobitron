# Mobitron

Mobitron is a functional MVP for a Hyderabad smart-device repair lead platform.
It combines a one-page guided customer journey with admin lead assignment,
technician assigned-job views, SEO repair pages, and Supabase-ready data
interfaces.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful routes:

- `/` - public guided repair request journey
- `/admin` - protected admin dashboard
- `/technician` - protected technician assigned-jobs portal
- `/login` - Supabase Auth staff login
- `/status/:token` - private customer status link
- `/hyderabad/mobile/samsung/galaxy-s24/screen-repair` - sample SEO page

## Current MVP Behavior

Public customer requests submit through API routes. With Supabase configured,
requests, photo storage paths, timeline events, and warranty records are written
server-side. Without Supabase credentials, requests use an in-memory server
fallback for local prototype review only. Staff dashboards require Supabase Auth
users with matching `profiles.role` values.

## Supabase Setup

1. Copy `.env.example` to `.env.local`.
2. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and
   server-only `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Create authenticated admin and technician users.
5. Add rows to `profiles` and `technicians` for role-based access.

The code includes Supabase browser/server clients, protected staff routes,
server-side request persistence, private repair-photo storage, and RLS policies
for catalog, lead, photo, technician, timeline, and warranty data.

## Verification

```bash
npm test
npm run lint
npm run build
```
