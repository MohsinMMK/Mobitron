# Mobitron Operations

Updated: 2026-12-07 (UTC)

## Production Topology

- **Canonical site:** [https://mobitron.in](https://mobitron.in)
- **Runtime:** Hostinger Business Web Hosting, Web App, Next.js on
  Node.js 24 (version pinned in `package.json`)
- **DNS and delivery:** Hostinger nameservers and CDN, with SSL enabled
- **Deployment source:** private GitHub repository `MohsinMMK/Mobitron`, branch
  `main`, with Hostinger auto-deployment enabled
- **Confirmed live release:** `08e29db01add6af62fe245ff890727b3995f10d6`
  (merge of PR #3, 2026-10-29). Confirmed from outside: the Next.js build id
  changed after the merge, 10 of the 13 home-page chunks are byte-identical to
  a local Node 24.22.2 build of the same tree (the other 3 differ only in
  minifier names and module ids, which depend on the build path), and
  `scripts/smoke-check.mjs` and `scripts/search-check.mjs` pass against
  https://mobitron.in. The earlier `1b42c6e2` release was confirmed in the
  Hostinger deployment dashboard with a clean provider security scan.
- **Rollback reference:** [https://mobitron.vercel.app](https://mobitron.vercel.app)
  remains available but is not the canonical production host.

The initial Hostinger migration used a clean Git archive. On 2026-09-04, the
Web App was recreated from the private GitHub repository so every push to
`main` now starts a Hostinger build automatically. The Business plan uses all
five available Web App slots; recheck capacity before creating another Web App.

## Continuous Integration

`.github/workflows/verify.yml` runs on one self-hosted runner,
`khanect-vps-mobitron` (label `mobitron-vps`), on the Khanect VPS (SSH alias
`khanect-vps`), not on GitHub-hosted runners. It was added on 2026-10-29
because GitHub-hosted jobs for this private repository were refused by an
account billing block.

- Runs as system user `mobitron-runner` from `/home/mobitron-runner/actions-runner`:
  no login shell, no sudo, not in the `docker` group, no production secrets.
- Service `actions.runner.MohsinMMK-Mobitron.khanect-vps-mobitron.service`. The
  drop-in `limits.conf` caps it at one CPU and 3 GB of memory, at nice 10 and
  idle I/O priority, because the VPS is a 2-CPU host shared with production
  services. One runner takes one job at a time, so the Node 22 and 24 matrix
  legs run one after the other, and the smoke server's port 3005 never clashes.
- The runner updates itself. `actions/setup-node` downloads Node into the
  runner's tool cache; the host only needs `git` and `curl`.
- Status: `sudo systemctl status actions.runner.MohsinMMK-Mobitron.khanect-vps-mobitron.service`.
  Remove: stop and uninstall the service with `sudo ./svc.sh uninstall` from the
  runner folder, then `./config.sh remove` as `mobitron-runner` with a removal
  token from `gh api -X POST repos/MohsinMMK/Mobitron/actions/runners/remove-token`.

## Runtime Configuration

Hostinger and the previous Vercel project had no environment variables at the
time of migration. The public catalogue and informational routes work without
them, but production customer mutations intentionally return `503` until all
three Supabase variables are configured:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Configure all three together. Never expose the service-role key to browser code
or prefix it with `NEXT_PUBLIC_`. Review and apply the checked-in Supabase schema
and migrations before enabling persistent production workflows.

## VPS container

Hostinger Business Web Hosting ends on 2026-12-11. mobitron.in then moves to
a container on the Khanect VPS, behind Cloudflare's proxy, until this section
and the production topology above are updated after the DNS switch.

- **Image:** the root `Dockerfile` builds a Next.js standalone server on Node
  22.23.4 (matching `.nvmrc`). It sets `BUILD_STANDALONE=1`, which is the only
  build that uses `output: "standalone"`. CI and any `next start` build keep
  the default output. The image runs as UID 10001, and only `/app/.next/cache`
  is writable.
- **Build on the VPS:** it has no BuildKit. Build from a `git archive` of the
  reviewed commit, with the classic builder capped so production keeps its
  CPU and memory. Use the full 40-character SHA (`git rev-parse HEAD`)
  everywhere; the build stops if `SOURCE_COMMIT` is missing. The repository's
  CI runner shares the VPS, so build when no CI run is in progress:

  ```bash
  docker build --memory 3g --memory-swap 3g --cpu-quota 100000 \
    --build-arg SOURCE_COMMIT=<full-sha> -t mobitron:<full-sha> .
  ```

- **Deploy:** the stack is `/srv/khanect/stacks/mobitron`. Its `.env` holds
  `MOBITRON_IMAGE=mobitron:<full-sha>` and `MOBITRON_SOURCE_SHA=<full-sha>`;
  change both together. Runtime secrets live in `/etc/khanect/mobitron.env`
  (the file must exist, even when empty). Then run
  `docker compose up -d --wait` in the stack folder. It returns only once the
  health check passes; a container that reports another commit never becomes
  healthy.
- **Rollback:** put the previous SHA back in both `.env` values and run
  `docker compose up -d --wait` again. This needs the previous image, so do
  not remove it until the new release is confirmed.

- **Health:** `GET /api/health` returns `{"status":"ok","commit":"<sha>"}`
  with `Cache-Control: no-store`. The container health check compares
  `commit` with the expected release.
- **Supabase:** `NEXT_PUBLIC_*` values are compiled into the build. Enabling
  Supabase means passing `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SITE_URL` as `--build-arg`
  values and putting all three Supabase variables in the runtime env file;
  run-time values alone leave sign-in disabled. Production has none today.
- **Client address:** the public rate limiter reads the first
  `X-Forwarded-For` value, then `X-Real-IP`. The reverse proxy in front of the
  container must set both to the real visitor address (Cloudflare's
  `CF-Connecting-IP`), replacing anything the client sent.

## Release Procedure

1. Confirm the intended release is committed, pushed, and clean:

   ```bash
   git status --short --branch
   git rev-parse HEAD
   git rev-parse origin/main
   ```

2. Run the consolidated verification pass:

   ```bash
   npm ci
   npm ls --all
   npm run check
   npm run build
   git diff --check
   ```

3. Push the verified commit to `origin/main`:

   ```bash
   git push origin main
   ```

4. Hostinger automatically builds the pushed `main` commit. Confirm the
   deployment uses these settings:

   - Framework: Next.js
   - Node version: 24.x
   - Root directory: `./`
   - Build and output settings: Next.js defaults

5. In **Websites → mobitron.in**, wait for Hostinger to report the deployment as
   **Completed**, the app as **Running**, and the displayed commit SHA as the
   pushed commit. If the CDN still serves older content, clear the site cache
   from the Mobitron dashboard. The dashboard's **Redeploy** action may be used
   to rebuild the currently selected GitHub branch without creating a ZIP.

6. Verify production independently. At minimum, require `200` responses for:

   - `/`
   - `/shop`
   - `/services`
   - `/business`
   - `/track`
   - `/how-it-works`
   - `/book`
   - `/login`
   - `/robots.txt`
   - `/sitemap.xml`

   Also confirm that protected APIs reject anonymous requests, pages have no
   broken images or horizontal overflow, and desktop/mobile browser sessions
   have no console errors.

## DNS and Email Safety

The website records use Hostinger CDN targets. Mobitron email uses Zoho MX, SPF,
and DKIM records in the same DNS zone. A website release must not reset the DNS
zone or replace the Zoho mail records. After any DNS change, verify both website
routing and mail records before considering the change complete.

## Release Reporting

Do not treat a successful build alone as production acceptance. A release
report must identify the exact Git SHA and Hostinger deployment, confirm that
the public domain serves the intended Mobitron application, list the checks
performed, and call out any missing environment or operational dependency.

## October 2026 upgrade and verification

The public-site expansion keeps About, Customer Help, FAQs, practical guides,
and Blog as separate destinations. Company details are sourced from the supplied
company profile. Reading pages no longer mount the decorative particle canvas;
marketing pages retain it. Default starter SVG assets were unused and removed.
Local screenshots stay under ignored `verification/`, outside the release source.

Runtime dependencies are updated to Next.js 16.4.3, React/React DOM 19.3.1,
Motion 14, and the current compatible UI, form, Supabase, and styling packages.
The test toolchain uses Vitest 5, jsdom 30, and ESLint 10. `npm run typecheck`
runs TypeScript 7 (installed as `@typescript/native`). The `typescript` package
name is aliased to Microsoft's `@typescript/typescript6` compatibility package
because the TypeScript ESLint parser's supported range is below 6.1 and
TypeScript 7 does not expose the JavaScript compiler API. `next build` resolves
that package and type-checks with its `tsc6` CLI. Node types target the minimum
supported Node 22 major; CI verifies Node 22 and 24.

ESLint uses the official `@eslint/compat` adapter to preserve Next, React,
import, and accessibility rule coverage on ESLint 10. The three legacy plugins'
ESLint peers are overridden to the tested core version. Next's lint-only
`fast-glob` dependency is replaced with `tinyglobby` 0.2.17 to remove the unpatched
`braces` advisory chain. The pinned Next plugin imports `globSync`; this project
uses its default single-project root discovery, without custom rootDir glob
settings. Recheck that interface before changing the pinned Next lint version
or adding monorepo root patterns. No advisories are hidden or excluded.

The minimum supported toolchain Node version is 22.22.2; `.nvmrc` selects
22.23.4. GitHub Verify runs clean installs, dependency-tree validation, lint,
types, tests, the full production build, and production HTTP smoke checks on
Node 22.23.4 and 24.22.2. The default Turbopack build and explicit Webpack build
were both checked locally. Production uses the explicit Webpack build because
Hostinger's Turbopack CSS worker exited before connecting during the first
release attempt. Hostinger was moved from its outdated Node 22.18.0 image to
Node 24.x; confirm the actual patch version in every deployment log.

No database schema change is required by this release. Existing atomic request
and photo-attachment migration contracts and mocked persistence tests pass.
No live database migration was applied: this checkout has no configured
Supabase connection. Persistent customer submissions and staff workflows remain
dependent on the production Supabase configuration described above; public-site
release checks do not claim those unconfigured workflows are operational.

Run `node scripts/smoke-check.mjs https://mobitron.in` after deployment. It
checks all authored public routes plus core pages, a representative repair SEO
page, anonymous API rejection, staff login redirects, sitemap exclusions, and
404 handling. The check is read-only and creates no production customer records.

Also run `node scripts/search-check.mjs https://mobitron.in` using the release's
production build manifest. It checks all 73 canonical information pages and 612
retained noindex repair presets and writes a page-level JSON report under the
ignored `verification` directory. See `docs/search-readiness.md` for the indexing
policy and account-verification boundaries, and `docs/scroll-performance.md` for
scroll measurement and acceptance coverage.

Browser SVG and ICO files must match the release bytes. The Apple PNG must match
the release dimensions and decoded RGBA pixels; Hostinger's CDN can losslessly
recompress PNG files and add metadata while preserving the exact displayed icon.

## October maintenance history

The framework and client maintenance branch merged into `main` as PR #1 on
2026-10-09. It moved Next.js and `eslint-config-next` from 16.3.8 to 16.4.0,
Supabase JS to 2.117.3, and pinned setup-node 7.1.0 and checkout 7.0.1 to their
full release commit SHAs, while keeping `next build --webpack`, the existing
caching model, and the Node 22/24 CI matrix. The 28 October upgrade (PR #2)
then moved Next.js to 16.4.3 and `.nvmrc` to 22.23.4; the 29 October pass moved
the Node 24 CI pin to 24.22.2. The current versions are the ones stated in the
October upgrade section above, `.nvmrc`, `package.json`, and
`.github/workflows/verify.yml`.

Maintenance branches still go through a reviewed PR: push the named branch and
check its exact head, never push it to `main` directly, merge it, or use a
hosting redeploy as part of maintenance verification. `main` remains the
automatic production deployment trigger, so confirm the deployed SHA in
Hostinger after every merge.

See [maintenance decisions](docs/maintenance-2026-10.md) for official version
sources, compatibility constraints, and the record of each pass.

## Public design release

`npm run build` regenerates the sandboxed Hairline illustrations from the
versioned sources and MIT-licensed kernel in `design/hairline/` before the
verified Webpack build. CI rejects any difference between those sources and
the committed public illustrations. The unused React Hairline dependency was
removed; GSAP drives the shared public-page motion.

Local visual review captures and standalone Hairline validation outputs remain
available in the checkout but are ignored by Git. Figure sources, production
HTML, licenses, and design documentation are retained in the release. No new
environment variables or database migrations are required.
