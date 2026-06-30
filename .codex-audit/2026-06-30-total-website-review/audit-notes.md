# Mobitron Website Audit Notes

Date: 2026-06-30
Target: http://localhost:3000
Mode: Combined UX, design, and accessibility review from screenshots, DOM inspection, and local build checks.

## Captured Steps

1. `01-home-desktop.png` - Home first viewport, desktop. Healthy structure, strong new editorial direction.
2. `02-home-mobile.png` - Home first viewport, mobile. Healthy reflow, no horizontal overflow, sticky CTA preserved.
3. `03-home-fullpage.png` - Home full page. Signature rhythm is present, but the page is not fully carried across the rest of the site.
4. `04-seo-page-desktop.png` - SEO repair page. Functional, but still uses the old green/beige system.
5. `05-login-desktop.png` - Staff login. Functional, but visually detached from the updated marketing language.
6. `06-admin-logged-out.png` - Admin route logged out. Correctly redirects to login.
7. `07-technician-logged-out.png` - Technician route logged out. Correctly redirects to technician login.
8. `08-status-unknown-token.png` - Unknown status token. Functional empty/error state, but visually sparse and old-system styled.
9. `09-repair-drawer-open.png` - Repair drawer. Functional and clear, but dense and visually still closer to the older system than the new landing page.

## Findings

### P1 - Public routes use two different design systems

Evidence: `01-home-desktop.png` and `02-home-mobile.png` use the new `DESIGN.md` language: white canvas, near-black CTA, editorial type, and warm signature cards. `04-seo-page-desktop.png`, `05-login-desktop.png`, and `08-status-unknown-token.png` still use the previous green/beige palette, heavier heading weights, rounded green cards, and older CTA styling.

Impact: Users entering from Google or staff/status links see a different product from the home page. This weakens trust and makes the redesign feel incomplete.

Suggested fix: Create shared page shell/button/card primitives aligned to `DESIGN.md`, then update SEO, login, status, and drawer surfaces to use the same near-black CTA, white canvas, hairline borders, and editorial spacing.

### P1 - Login inputs are not programmatically labeled

Evidence: DOM inspection of `05-login-desktop.png` found the email and password inputs have no `id`, no associated `label[for]`, no `name`, and no `aria-label`. They are visually wrapped by labels, so sighted users can understand them, but programmatic inspection reports no explicit label relationship.

Impact: This is an accessibility and autofill robustness risk on the staff login path.

Suggested fix: Add `id`, `name`, and `htmlFor` wiring for email/password. Keep visible labels.

### P2 - Desktop SEO/status pages keep the sticky bottom CTA

Evidence: `04-seo-page-desktop.png` and `08-status-unknown-token.png` show the mobile-style sticky bottom repair bar on desktop. On the SEO page it competes with the main booking panel CTA; on the status empty state it dominates a sparse page.

Impact: Desktop users get duplicate actions and the bottom bar visually crowds the page. The home page already solved this by hiding the bottom bar at large breakpoints.

Suggested fix: Pass `bottomBarClassName="lg:hidden"` for SEO/status uses, or make the controller default to mobile-only when the page already has a desktop CTA.

### P2 - Repair drawer starts on step 2 when prior session state exists

Evidence: `09-repair-drawer-open.png` opened at "Step 2 of 6" / Brand because the drawer restores session draft state.

Impact: Draft restoration is useful, but there is no visible "start over" or "clear saved draft" affordance in the opening state. A returning or test user may be confused if they expected a fresh request.

Suggested fix: Add a small "Start over" control in the drawer header/footer when restored draft state exists, and make the restored-state copy explicit.

### P2 - Home top nav overflows the captured full-page screenshot edge

Evidence: `03-home-fullpage.png` shows the right side of the sticky header clipped in the screenshot capture while the DOM reports no horizontal overflow. This may be a screenshot/rendering artifact, but it is worth checking at standard 1024-1280 widths.

Impact: If reproduced in real browser viewports, nav items or the CTA could be partially hidden.

Suggested fix: Re-check the header with viewport widths from 1024 to 1280 and tighten nav gaps or hide secondary nav sooner if needed.

### P3 - Console warning history includes Next image aspect-ratio warnings

Evidence: Browser logs still include warnings for `/repair-flow/category-*.svg` images. These may be stale from the previous run, but they should be cleared and rechecked after a fresh browser session.

Impact: Low functional risk, but worth cleaning because image sizing warnings can mask real regressions.

Suggested fix: Restart the browser tab/session and confirm whether warnings recur. If they do, set both rendered width and height behavior consistently on those `Image` instances.

## Verification

- `npm test` passed: 10 test files, 29 tests.
- `npm run build` passed.
- Captured pages showed no horizontal overflow in DOM metadata.
- Repair drawer opened successfully from the landing CTA.

## Evidence Limits

This audit did not use authenticated Supabase credentials, so logged-in admin and technician dashboards were only reviewed through their logged-out redirects. Accessibility findings are based on screenshots and DOM inspection, not a full screen-reader or keyboard-only pass.
