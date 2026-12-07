# Mobitron Operations

Updated: 2026-12-07 (UTC)

## Production Topology

- **Canonical site:** [https://mobitron.in](https://mobitron.in)
- **Runtime (since 2026-12-07):** a container on the Khanect VPS
  (srv1222580, `194.164.149.3`), stack `/srv/khanect/stacks/mobitron`,
  listening on `127.0.0.1:3032` behind Caddy. See [VPS container](#vps-container).
- **DNS and delivery:** Cloudflare, proxied. See [Cloudflare](#cloudflare).
- **Live release on 2026-12-07:** `90ebf2026ecafcc8bcf2ced35da76c09e936eb9e`
  (the PR #7 branch), confirmed by `/api/health`. `scripts/smoke-check.mjs`
  (79 routes) and `scripts/search-check.mjs` (73 canonical pages, 612 noindex
  pages) pass against https://mobitron.in.
- **Rollback reference:** [https://mobitron.vercel.app](https://mobitron.vercel.app)
  remains available but is not the canonical production host.

Until 2026-12-07 the site ran as a Hostinger Business Web Hosting Web App that
built every push to `main`. That plan ends on 2026-12-11 and is not renewed.
Its Git auto-deployment was turned off on 2026-12-07, so pushes to `main` no
longer build there. Merges to `main` now reach the VPS through
[Automatic deploys](#automatic-deploys) once that timer is enabled.

## Continuous Integration

`.github/workflows/verify.yml` runs on GitHub-hosted `ubuntu-24.04` runners,
free now that the repository is public. Both legs of the Node 22 and 24 matrix
run in parallel, each on its own machine.

From 2026-10-29 to 2026-12-07 it ran on a self-hosted runner on the Khanect VPS
(`khanect-vps-mobitron`), because hosted jobs for the then-private repository
were refused by an account billing block. That runner, its service and its
`mobitron-runner` system user were removed before the repository was made
public: a public repository must never use self-hosted runners, because a pull
request from a fork could run code on the host.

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

mobitron.in has run from this container, behind Cloudflare's proxy, since
2026-12-07.

- **Image:** the root `Dockerfile` builds a Next.js standalone server on Node
  22.23.4 (matching `.nvmrc`). It sets `BUILD_STANDALONE=1`, which is the only
  build that uses `output: "standalone"`. CI and any `next start` build keep
  the default output. The image runs as UID 10001, and only `/app/.next/cache`
  is writable.
- **Build on the VPS:** it has no BuildKit. Build from a `git archive` of the
  reviewed commit, with the classic builder capped so production keeps its
  CPU and memory. Use the full 40-character SHA (`git rev-parse HEAD`)
  everywhere; the build stops if `SOURCE_COMMIT` is missing. CI no longer
  runs on the VPS, so a build only competes with production:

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

## Automatic deploys

`mobitron-autodeploy.timer` on the VPS deploys every commit on `main` whose
`Verify` run passed. It is pull-based because the CI runner has no Docker
access and no production secrets. Source: `deploy/vps/` in this repository.
It follows the same design as Kawave's `khanect-kawave-autodeploy`.

Every 5 minutes the timer starts `/usr/local/sbin/mobitron-autodeploy` as
root. A run:

1. reads the current release from `MOBITRON_SOURCE_SHA` in
   `/srv/khanect/stacks/mobitron/.env`. It does nothing if
   `http://127.0.0.1:3032/api/health` reports a different commit, because a
   manual change may be in progress;
2. waits, and records nothing, while any workflow run of the repository is
   queued or in progress (pushes and pull requests alike), or the local
   runner is running a job. The build and CI share the VPS's 2 CPUs;
3. finds the newest successful `verify.yml` push run on `main` whose commit
   is strictly ahead of the current release. Older, re-run and diverged
   commits are skipped;
4. skips a commit recorded as `deployed` or `failed`. A failed commit is
   never rebuilt on its own; the next commit on `main` replaces it. A switch
   cut short by a service stop or reboot is rolled back, recorded as
   `interrupted` and retried on the next run;
5. downloads that commit's source archive from GitHub and builds
   `mobitron:<sha>` with the limits in [VPS container](#vps-container)
   (classic builder, `--memory 3g --memory-swap 3g --cpu-quota 100000`, at
   most 40 minutes). It then checks that the image's `SOURCE_COMMIT` is that
   commit. An image that already exists with the right `SOURCE_COMMIT` (a
   manual build, say) is reused;
6. writes a switch marker, sets both `.env` values and runs
   `docker compose up -d --wait`. It then requires `/api/health` to report
   the new commit;
7. on any failure, including the service being stopped, puts the previous
   SHA back in `.env`, brings the previous image up and checks it. If the
   previous release is not healthy either, the marker stays and every
   later run re-checks it and deploys nothing until it is healthy;
8. on success keeps the five newest `mobitron:<sha>` images, plus the
   current and previous ones, and removes older ones.

It never touches Caddy or `/etc/khanect/mobitron.env`, and it never runs a
database migration.

| Path | Purpose |
| --- | --- |
| `/usr/local/sbin/mobitron-autodeploy` | The deployer (`deploy/vps/mobitron-autodeploy`) |
| `/etc/systemd/system/mobitron-autodeploy.{service,timer}` | Units (`deploy/vps/`) |
| `/etc/khanect/mobitron-autodeploy.token` | Read-only GitHub token, `root:root 0600` |
| `/etc/khanect/mobitron-autodeploy.env` | Optional `MOBITRON_DEPLOY_*` overrides |
| `/etc/khanect/mobitron-build.env` | Optional `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` build values; no other keys are accepted |
| `/var/lib/mobitron-autodeploy/outcomes/<sha>.json` | One record per commit: `deployed`, `failed` or `interrupted`, with the reason |
| `/var/lib/mobitron-autodeploy/last.json` | The latest record |
| `/var/lib/mobitron-autodeploy/logs/<sha>.log` | Build output (last 20 builds) |
| `/var/lib/mobitron-autodeploy/inflight.json` | Switch marker; present only during a switch or after a failed rollback |
| `/var/lib/mobitron-autodeploy/paused` | Pause file |

**Token.** Use a fine-grained personal access token with resource owner
`MohsinMMK`, repository access *Only select repositories* →
`MohsinMMK/Mobitron`, and repository permissions **Actions: Read-only** and
**Contents: Read-only** (Metadata: Read-only is added automatically). A
deploy key will not do: it cannot read Actions runs. Install it without it
ever appearing in shell history or a process list. Log in first with
`ssh -t khanect-vps` (the prompt needs a terminal), then run this, paste the
token at the `Token:` prompt and press Enter. It uses `bash`, because the
host's `/bin/sh` is dash, whose `read` has no `-s`:

```bash
sudo bash -c 'umask 077; IFS= read -rsp "Token: " t && printf "%s\n" "$t" > /etc/khanect/mobitron-autodeploy.token'
```

Check it without printing it: `sudo stat -c '%U:%G %a %s bytes' /etc/khanect/mobitron-autodeploy.token`
should show `root:root 600` and a non-zero size.

When the token expires, every run logs `GitHub ... returned HTTP 401` and
the service fails. Production keeps running the current release. Replace
the file the same way.

**Install or update** (from a checkout of `main` on your machine):

```bash
scp deploy/vps/mobitron-autodeploy deploy/vps/mobitron-autodeploy.service deploy/vps/mobitron-autodeploy.timer khanect-vps:/tmp/
ssh khanect-vps 'sudo install -m 0755 -o root -g root /tmp/mobitron-autodeploy /usr/local/sbin/ && sudo install -m 0644 -o root -g root /tmp/mobitron-autodeploy.service /tmp/mobitron-autodeploy.timer /etc/systemd/system/ && sudo systemctl daemon-reload'
ssh khanect-vps 'sudo /usr/local/sbin/mobitron-autodeploy --dry-run'
ssh khanect-vps 'sudo systemctl enable --now mobitron-autodeploy.timer'
```

`--dry-run` changes nothing and builds nothing. It reports the current
release, whether CI is busy and which commit a run would deploy, and
downloads and unpacks that commit's source to prove the token works. Add
`--assume-current <full-sha>` to see what it would pick if another commit
were live.

**Operate:**

- Status: `systemctl list-timers mobitron-autodeploy.timer` and
  `journalctl -u mobitron-autodeploy.service -n 50`.
- Pause: `sudo touch /var/lib/mobitron-autodeploy/paused`. Resume:
  `sudo rm /var/lib/mobitron-autodeploy/paused`. Pause before any manual
  release or rollback.
- Retry a failed commit: fix the cause, then
  `sudo rm /var/lib/mobitron-autodeploy/outcomes/<sha>.json`. Usually it is
  simpler to merge the fix, which deploys as the next commit.
- Manual rollback: pause first, then follow the rollback steps in
  [VPS container](#vps-container). The deployer will not redeploy a commit
  that already has a `deployed` record, so a rollback stays in place until
  the next commit on `main`. Resume after that commit is merged.
- A diverged current release (for example after deploying a branch by hand)
  makes every run log a warning and deploy nothing. Deploy the head of
  `main` by hand once, and the timer takes over again.
- After a failed rollback (`inflight.json` with `"restoring": true`), fix the
  stack by hand. The next run that finds the `.env` release healthy clears
  the marker.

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

3. Merge the reviewed PR into `main` and note the merge commit's full SHA.
   Once `Verify` passes on that commit, `mobitron-autodeploy.timer` builds and
   deploys it within about 5 minutes (plus the build time); see
   [Automatic deploys](#automatic-deploys). Check the outcome with
   `sudo cat /var/lib/mobitron-autodeploy/last.json`, then go to step 6.
   Steps 4 and 5 are the manual path, for when the timer is paused or a
   release has to go out by hand.

4. Copy that exact commit to the VPS and build the image (see
   [VPS container](#vps-container) for the build limits). Pause the automatic
   deployer first (`sudo touch /var/lib/mobitron-autodeploy/paused`) so it
   does not switch the stack while you work:

   ```bash
   sha=$(git rev-parse origin/main)
   git archive --format=tar "$sha" | ssh khanect-vps "mkdir -p /tmp/mobitron-$sha && tar -x -C /tmp/mobitron-$sha"
   ssh khanect-vps "cd /tmp/mobitron-$sha && sudo docker build --memory 3g --memory-swap 3g --cpu-quota 100000 --build-arg SOURCE_COMMIT=$sha -t mobitron:$sha ."
   ```

5. In `/srv/khanect/stacks/mobitron/.env`, set `MOBITRON_IMAGE=mobitron:<sha>`
   and `MOBITRON_SOURCE_SHA=<sha>` (keep a copy of the old file), then run
   `sudo docker compose up -d --wait` in that folder. Confirm
   `https://mobitron.in/api/health` reports the new commit, then remove
   `/tmp/mobitron-<sha>`. Images are kept for 30 days, so the previous one
   stays available for a rollback. Remove the pause file when you are done.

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

   Run `node scripts/smoke-check.mjs https://mobitron.in` and
   `node scripts/search-check.mjs https://mobitron.in`.
   Also confirm that protected APIs reject anonymous requests, pages have no
   broken images or horizontal overflow, and desktop/mobile browser sessions
   have no console errors.

## Cloudflare

- **DNS:** proxied `A` records for `mobitron.in` and `www.mobitron.in` to
  `194.164.149.3`. Caddy redirects `www` to the apex with a 308.
- **TLS:** SSL mode Full (strict). Caddy serves a Cloudflare Origin CA
  certificate (`/etc/caddy/certs/mobitron.in.pem`, valid to 2041-12-03).
  Caddy answers 403 to any client that is not a Cloudflare address, so the
  site cannot be reached by IP.
- **Visitor address:** Caddy sets `X-Forwarded-For` and `X-Real-IP` to
  `CF-Connecting-IP`. Caddy 2.6 cannot log the client IP as a field; the
  visitor address is the logged `Cf-Connecting-Ip` request header.
- **Zone settings changed on 2026-12-07:** Always Use HTTPS on, minimum TLS
  1.2, Browser Cache TTL "Respect existing headers", and Email Address
  Obfuscation off. Obfuscation rewrites `mailto:` links into
  `/cdn-cgi/l/email-protection`, which fails `scripts/search-check.mjs`;
  keep it off.
- **Caching:** never cache HTML; pages send `s-maxage=31536000`, which a
  cache rule would honour for a year. The one cache rule, "Next.js static
  assets and images only (never HTML)", makes only paths starting with
  `/_next/static/`, `/_next/image` or `/mobitron/` eligible, with origin TTLs
  respected. `/mobitron/*` files send `max-age=0`, so in practice only
  `/_next/static` and `/_next/image` are cached at the edge.
- **Purging:** the migration API token cannot edit cache rules or purge.
  Use the dashboard: Caching > Configuration > Purge Everything. A release
  does not need a purge: static asset names change with every build and HTML
  is never cached.
- **Rollback to Hostinger:** not possible after 2026-12-11.

## DNS and Email Safety

Mobitron email uses Zoho MX, SPF (`v=spf1 include:zoho.in ~all`) and DKIM
(`zoho._domainkey`) records in the Cloudflare zone, plus a monitoring-only
DMARC record (`_dmarc`, `p=none`) added on 2026-12-07. A website release must
not change these. After any DNS change, verify both website routing and mail
records before considering the change complete.

## Release Reporting

Do not treat a successful build alone as production acceptance. A release
report must identify the exact Git SHA and the commit `/api/health` reports, confirm that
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
hosting redeploy as part of maintenance verification. After every merge, deploy
`main` with the Release Procedure and confirm the SHA `/api/health` reports.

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
