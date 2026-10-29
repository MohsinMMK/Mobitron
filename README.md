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
nvm use
npm ci
npm run dev
```

Open `http://localhost:3000`.

Useful routes:

- `/` - public mobile-first service entry
- `/shop` - new devices, checked pre-owned devices, and accessories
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
npm ci
npm ls --all
npm run check
npm run build
git diff --check
```

## Public content and publishing

The expanded public website adds 62 detail pages and six directory pages:
`/resources`, `/blog`, `/guides/buying`, `/guides/repairs`,
`/guides/business`, and `/sitemap`. Together with five core pages, these form the
73 canonical information pages in the XML sitemap. The 612 device/fault repair
URLs remain usable booking presets with `noindex, follow` and are excluded from
the sitemap. Staff pages, booking, and private status links are also excluded.
See [search publishing policy](docs/search-readiness.md) and the
[page inventory](docs/search-page-inventory.csv) for coverage and evidence.

Author content in `src/content/public-pages.json`. Each record needs a unique
`path`, a `title`, a `summary`, a supported `group`, and readable `sections`.
Sections contain a heading, paragraphs, and optional checklist items. Runtime
schema validation rejects malformed records. Search, article navigation,
related pages, static routes, and sitemap entries derive from the same content.

To publish a content update, review the factual statements, run the verification
commands above, inspect the affected pages locally, then follow the existing
release process in `OPERATIONS.md`. Content is maintained through reviewed
repository changes; no external CMS, automated translation, or live inventory
integration was added.

The company profile supplies the company name, both contact numbers, email,
Al Mansoura address, map link, and CR number in `src/lib/site-config.ts`. Public
contact links open calls, email drafts, or Maps; they do not send enquiries
automatically. Service and trading descriptions reflect the supplied profile.

Business information still required for later publishing includes opening
hours, actual product specifications and availability,
approved privacy/terms/transaction policies, permission-backed case studies,
and reviewed Arabic translations. Customer help pages explain questions to ask;
they do not establish unconfirmed commercial policies.

### Public section ownership

- `/about`: company story, approach, capabilities, and location.
- `/support`: customer help for existing requests, quotes, and aftercare.
- `/faq`: dedicated expandable questions and answers.
- `/resources` and `/guides/*`: practical preparation and service guides only.
- `/blog` and `/blog/*`: editorial technology articles only.

Navigation exposes these destinations directly. `public-pages.json` assigns articles to `Blog` and practical instructions to `Guides`; `pagesForHub` keeps them separate. `contentParent` owns breadcrumbs, so top-level company/help pages never appear beneath the guide library. Existing URLs remain available. Add company information to About, customer-service information to Help, instructions to Guides, and articles to Blog.

### Upgrade checks

Use Node 22.23.4 (`.nvmrc`) or a supported newer LTS runtime. `npm run check`
runs lint, type checking, tests, and the full dependency audit. GitHub Verify
checks clean installs and production routes on Node 22 and 24. For a built local
server, run `node scripts/smoke-check.mjs http://127.0.0.1:3005` and
`node scripts/search-check.mjs http://127.0.0.1:3005`. The second checker crawls all
73 information pages and 612 noindex request presets; CI runs both checkers.
The security
overrides and migration boundaries are documented in `OPERATIONS.md`.

The separate October maintenance draft evaluates Next.js and its matching lint
config at 16.4.0, Supabase JS 2.117.3, and SHA-pinned setup-node 7.1.0. It retains
the Webpack production build, Node 22/24 verification matrix, and TypeScript 6
compiler API. See [maintenance decisions](docs/maintenance-2026-10.md) for
compatibility evidence and intentionally deferred upgrades. A draft PR does
not change the deployed `main` release.

The 28 October dependency upgrade moves every package to its latest release,
including Next.js 16.4.3, `@hookform/resolvers` 6 and TypeScript 7 for `tsc`.
TypeScript 6 stays installed under the `typescript` name for typescript-eslint.
The same document records the versions and the one held major.

The 29 October pass moves lucide-react to 1.64.0, refreshes transitive
packages, and pins Node 24.22.2 in CI. `@types/node` stays on the Node 22
declarations because Node 22 is the lowest supported runtime.
