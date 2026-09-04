# Mobitron Operations

Updated: 2026-09-04

## Production Topology

- **Canonical site:** [https://mobitron.in](https://mobitron.in)
- **Runtime:** Hostinger Business Web Hosting, Web App, Next.js 16.3 on Node.js 22
- **DNS and delivery:** Hostinger nameservers and CDN, with SSL enabled
- **Deployment source:** private GitHub repository `MohsinMMK/Mobitron`, branch
  `main`, with Hostinger auto-deployment enabled
- **Source of the current release:** the latest successfully deployed `main`
  commit shown in the Hostinger deployment dashboard
- **Rollback reference:** [https://mobitron.vercel.app](https://mobitron.vercel.app)
  remains available but is not the canonical production host.

The initial Hostinger migration used a clean Git archive. On 2026-09-04, the
Web App was recreated from the private GitHub repository so every push to
`main` now starts a Hostinger build automatically. The Business plan uses all
five available Web App slots; recheck capacity before creating another Web App.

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

## Release Procedure

1. Confirm the intended release is committed, pushed, and clean:

   ```bash
   git status --short --branch
   git rev-parse HEAD
   git rev-parse origin/main
   ```

2. Run the consolidated verification pass:

   ```bash
   npm test
   npm run lint
   npx tsc --noEmit
   npm run build -- --webpack
   git diff --check
   ```

3. Push the verified commit to `origin/main`:

   ```bash
   git push origin main
   ```

4. Hostinger automatically builds the pushed `main` commit. Confirm the
   deployment uses these settings:

   - Framework: Next.js
   - Node version: 22.x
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
