# Design MD Verification Audit

Date: 2026-06-30
Target: http://localhost:3000/

## Verification Run

- `npm test` passed: 11 test files, 33 tests.
- `npm run lint` passed.
- `npm run build` passed.
- `npx @google/design.md lint DESIGN.md` exited 0 with one warning: no YAML frontmatter or fenced YAML block.

## Browser Evidence

Screenshots captured in this folder:

- `01-home-desktop.png`
- `02-home-mobile.png`
- `03-home-fullpage.png`
- `04-seo-page-desktop.png`
- `05-login-desktop.png`
- `06-status-empty-desktop.png`
- `07-repair-drawer.png`
- `metadata.json`

## Findings

1. SEO landing copy still exposes internal operations language.
   - File: `src/app/hyderabad/[category]/[brand]/[model]/[issue]/page.tsx`
   - Lines: 103-107, 129-132
   - Evidence: `04-seo-page-desktop.png`
   - Notes: Customer-facing copy says "admin assigns" and "admin and technician confirm". This makes the page feel operational rather than production-grade and conflicts with the Design MD direction to keep surfaces quietly editorial and customer-ready.

2. Repair drawer still reads like an internal intake tool.
   - File: `src/components/public/RepairWizard.tsx`
   - Lines: 60-67, 428-434, 476-484
   - Evidence: `07-repair-drawer.png`
   - Notes: The drawer uses phrases such as "Repair intake", "Build the repair request", and "Admin can correct details later". This is the clearest remaining source of test-site tone in the customer journey.

3. Floating bottom CTA is visually close but not fully aligned to the Design MD palette.
   - File: `src/components/public/CustomerBottomBar.tsx`
   - Lines: 26-42
   - Evidence: visible on mobile/browser flows through the request entry point.
   - Notes: It still uses the previous green-black and tan values (`#17201d`, `#d6ccbe`, `#b36b2c`) instead of the documented near-black, hairline gray, and signature coral system.

4. `DESIGN.md` passes lint with a structural warning.
   - File: `DESIGN.md`
   - Notes: The Design MD linter accepts the file but warns that there is no YAML frontmatter or fenced YAML. This is not blocking, but adding minimal metadata would make the file cleaner for future tooling.

## Passes

- Home desktop and mobile have no horizontal overflow.
- Home uses the documented white editorial canvas, near-black primary CTA, hairline borders, signature coral, cream callout, and dark band.
- No prototype/test placeholder language was detected on the home page or public status page in the browser metadata.
- The current Next dev indicator visible in screenshots is a local dev artifact, not application UI.
