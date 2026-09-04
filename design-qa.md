# Mobitron Design QA

## Comparison target

- Source visual truth: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/37-blanca-current-mobile.jpg` (desktop 1280 × 720 capture despite the historical filename).
- Product-form reference: Apple Support's official iPhone 17 Pro Max rear-view guide and Apple's iPhone 17 Pro design page, used to verify the broad forged camera plateau, three rear cameras, flash/LiDAR placement, aluminum unibody, and inset Ceramic Shield back treatment.
- Supporting source captures: `04-blanca-story-desktop.jpg`, `06-blanca-technology-desktop.jpg`, `09-blanca-racquets-desktop.jpg`, and `10-blanca-product-desktop.jpg` in the same directory.
- Browser-rendered implementation: `http://127.0.0.1:3001/`
- Implementation screenshot: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/43-mobitron-iphone17-blur-desktop.jpg`.
- State: fixed dark presentation, homepage, initial viewport.
- Viewport: source and implementation are both 1280 × 720 CSS pixels at 1× capture density, normalized to 640 × 360 per side for the primary comparison.

## Evidence

- Full-view comparison: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/45-reference-vs-iphone17-blur.jpg`. It places the current 1280 × 720 reference and implementation in one normalized 640 × 360 per-side image.
- Focused before/after comparison: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/46-before-vs-iphone17-blur.jpg`, showing the older square camera island against the new wide-plateau device and optical edge diffusion.
- Responsive implementation: `/Users/mohsinkhan/Documents/Khanect/Personal/Mobitron/output/playwright/mobile-hero-no-css-blur.png` (390 × 844 browser capture). The 320 × 568 edge-case capture is `/Users/mohsinkhan/Documents/Khanect/Personal/Mobitron/output/playwright/mobile-hero-320x568.png`.
- Responsive comparison: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/34-reference-vs-final-mobile.jpg`, normalized to two 400 × 900 panels. The supplied mobile source capture has an offset crop, so it is supporting evidence rather than the primary fidelity target.
- Focused subpage comparison: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/27-refined-subpages.jpg`.
- Focused responsive subpage comparison: `/Users/mohsinkhan/.codex/visualizations/2026/09/03/mobitron-deep-audit/30-refined-mobile-subpages.jpg`.

## Fidelity review

- Fonts and typography: the reference stylesheet confirms Aeonik Pro. Mobitron uses the self-hosted open Figtree family as its metric and visual match, with a regular display weight, restrained tracking, and the same clean geometric-grotesk character.
- Spacing and layout rhythm: the header and body now share one outer frame. The hero uses strong negative space; the selector uses an asymmetric 7/5 composition; mobile exposes the next card without overflow.
- Colors and tokens: near-black, graphite, white, and warm neutral surfaces dominate. Yellow and gold were removed; maroon is the only restrained accent.
- Image quality and asset fidelity: the high-resolution 1672 × 941 hero now uses the iPhone 17 Pro Max's identifying wide camera plateau and inset back-panel form in neutral Deep Blue/graphite lighting. The device remains crisp with no CSS or backdrop blur; localized tonal haze and restrained edge gradients provide text separation without degrading camera detail. No placeholder or code-drawn imagery is used.
- Copy and content: the homepage is reduced to promise, three routes, and trust proof. Each route has one short benefit and one clear action.
- Interaction and accessibility: route links, mobile navigation, and the repair CTA were exercised in the browser. The removed theme control is absent from the accessibility tree; image-card accessible names are concise and reduced-motion behavior remains intact.

## Comparison history

### Iteration 1

- [P1] The homepage asked customers to choose a route twice.
- [P2] Maroon and yellow casts inside the photography competed with the interface.
- [P2] Header and content rails did not share a consistent outer alignment.
- [P2] Mobile navigation labels were undersized and visually dense.
- Fixes: removed the duplicate decision guide, added a non-interactive trust proof, regenerated neutral imagery, replaced gold with restrained maroon, aligned the shared frame, and increased mobile label legibility.
- Earlier evidence: `02-mobitron-home-wide-attempt.jpg`, `05-mobitron-paths-desktop.jpg`, `08-mobitron-guide-centered-desktop.jpg`, and `11`–`13` subpage captures in the audit directory.

### Iteration 2

- Post-fix evidence: `31-mobitron-final-home-desktop.jpg`, `32-mobitron-final-home-mobile.jpg`, `33-reference-vs-final-home.jpg`, and `34-reference-vs-final-mobile.jpg`.
- No actionable P0, P1, or P2 differences remain. The left-aligned Mobitron headline and persistent mobile service navigation are intentional product adaptations rather than fidelity defects.

### Iteration 3

- [P1] User review identified the angled, right-heavy phone image and left-aligned title as materially different from the reference's centered focal composition.
- [P2] The former Geist typography was clean but did not reproduce the reference's Aeonik Pro proportions closely enough.
- [P2] The light-theme hero weakened the reference's dark cinematic continuity.
- Fixes: regenerated the hero as a straight, centered full-phone composition; centered and reduced the two-line display title; added a restrained radial and bottom edge scrim; made the home hero consistently dark; and replaced Geist Sans with self-hosted Figtree while retaining Geist Mono for code-like data.
- Post-fix evidence: `40-mobitron-centered-hero-final-desktop.jpg`, `41-reference-vs-centered-hero.jpg`, and `42-mobitron-centered-hero-final-mobile.jpg`.
- Computed-style check: both reference and implementation render the desktop hero heading at `88px`, weight `400`, on a centered axis. The reference reports `Aeonik Pro`; Mobitron reports self-hosted `Figtree`. The implementation background reports `50% 50%` with `cover` sizing.
- Theme check: switching between light and dark site themes keeps the same neutral centered hero image and light hero ink, preserving the intended cinematic treatment.

### Iteration 4

- [P1] The centered device still used an older square camera-island silhouette rather than the requested iPhone 17 Pro Max rear design.
- [P2] The existing dark scrim reduced brightness but did not create the premium optical diffusion requested at the top, bottom, and corners.
- Fixes: replaced the hero photography with a current iPhone 17 Pro Max–style Deep Blue rear view featuring the broad forged camera plateau and inset back panel; added a restrained full-image softness plus an edge-weighted masked backdrop blur that fades toward the center.
- Post-fix evidence: `43-mobitron-iphone17-blur-desktop.jpg`, `44-mobitron-iphone17-blur-mobile.jpg`, `45-reference-vs-iphone17-blur.jpg`, and `46-before-vs-iphone17-blur.jpg`.
- Responsive check: at 390 × 844, the hero is 390 × 704, the title stays within a 351px box, the CTA remains fully visible at 358 × 56.4, and document scroll width equals the 390px viewport.

### Iteration 5

- [P1] The mobile hero was capped at 44rem, leaving a visible band of the next section between the hero and the fixed tab bar on taller phones.
- [P2] The mobile device image remained clearer than requested behind the overlapping headline.
- Fixes: replaced the capped small-viewport height with `100dvh` (plus `100vh` fallback), kept the CTA 16px above the fixed navigation, increased the mobile base image blur to 2px, and increased the masked edge blur to 16px.
- Post-fix evidence: `output/playwright/mobile-hero-fullscreen-blur-final.png` at 390 × 844 and `output/playwright/mobile-hero-320x568.png` at 320 × 568.
- Responsive check: at 390 × 844, the hero fills 844px, the CTA ends at 756px, and the navigation begins at 771.8px. At 320 × 568, the content-safe hero is 576px, the CTA ends at 480px, and navigation begins at 495.8px. At 430 × 932, the hero fills 932px and maintains the same 16px CTA-to-navigation gap. Document width equals viewport width at every checked size.

### Iteration 6

- [P1] User review found that the combined 2px full-image blur and 16px masked edge blur made the mobile device look muddy and low quality.
- Fix: removed Gaussian blur from the device layer, reduced edge diffusion to 6px, tightened its mask to the outer field, and preserved text contrast through the existing dark tonal scrim.
- Post-fix evidence: `output/playwright/mobile-hero-balanced-softness.png` at 390 × 844.
- Computed-style check: the mobile device filter contains saturation, contrast, and brightness adjustments only; the masked edge layer reports `blur(6px)`. Hero height remains 844px, the CTA-to-navigation gap remains 15.8px, and document width equals viewport width.

### Iteration 7

- [P1] The remaining 6px edge diffusion still read as an artificial blur because it followed a generic oval rather than the product geometry or headline position.
- Fix: removed backdrop blur and blur masks entirely. Replaced them with a localized dark radial haze behind the headline plus restrained top, bottom, and corner gradients; the device layer now uses tonal adjustments only.
- Post-fix evidence: `output/playwright/mobile-hero-no-css-blur.png` at 390 × 844.
- Computed-style check: the mobile device filter contains no blur, the overlay backdrop filter reports `none`, hero height remains 844px, the CTA-to-navigation gap remains 15.8px, document width equals viewport width, and the browser console reports no errors or warnings.

### Iteration 8

- [P1] The light-theme preference script and header toggle conflicted with the requested single dark presentation and allowed the rest of the website to change independently of the cinematic hero.
- Fix: removed the toggle component and its test, removed local-storage and system-preference initialization, removed theme-change observation, made the root palette dark by default, and server-rendered both the `dark` class and `data-theme="dark"` marker.
- Post-fix evidence: `output/playwright/dark-only-home-desktop.png` at 1280 × 720 and `output/playwright/dark-only-shop-mobile.png` at 390 × 844.
- Runtime check: the root reports dark color-scheme even when a stale `mobitron-theme=light` value exists, no theme-switch button appears in the accessibility tree, the regular Shop surface renders `#0B0C0D`, the desktop navigation center equals the 640px viewport center, mobile document width equals viewport width, and the browser console reports no errors or warnings.

## Findings

No actionable P0, P1, or P2 findings remain after the iteration 8 dark-only conversion.

## Open questions

None for this scope. Shop inventory, pricing, and direct commercial contact remain intentionally absent because verified business data was not provided.

## Implementation checklist

- [x] Neutralize maroon, red, yellow, and gold inside principal imagery.
- [x] Remove the duplicate route decision.
- [x] Keep one dominant action per hero.
- [x] Align header, page, and footer frames.
- [x] Verify desktop and mobile routes in the in-app browser.
- [x] Run tests, lint, type-check, production build, and diff validation.

## Follow-up polish

No blocking polish remains.

final result: passed
