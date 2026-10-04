---
name: Mobitron
description: Precise device, repair, and business interfaces with a carbon-to-maroon-to-warm-white public canvas.
colors:
  site-bg: "#0b0c0d"
  site-surface: "#141517"
  site-surface-strong: "#1d1e20"
  site-ink: "#f7f7f3"
  site-muted: "#b3b2ae"
  site-line: "#333437"
  site-control: "rgb(238 238 240 / 10%)"
  site-control-hover: "rgb(238 238 240 / 20%)"
  status-control: "rgb(24 29 38 / 8%)"
  status-control-hover: "rgb(24 29 38 / 14%)"
  status-ink: "#181d26"
  site-maroon: "#8a293a"
  site-maroon-strong: "#681d2a"
  site-accent: "#7a2636"
  site-on-maroon: "#ffffff"
  site-focus: "#c96e7e"
  site-focus-on-dark: "#f1c7cf"
  home-inset: "rgb(253 251 249 / 46%)"
  home-ink: "#251c20"
  home-muted: "#5c414b"
  home-line: "#c9aab5"
  home-focus-active: "#f4c7ce"
  operational-primary: "oklch(0.228 0.013 107.4)"
  operational-primary-foreground: "oklch(0.988 0.003 106.5)"
  public-bg: "#fdfbf9"
  public-surface: "#f0e3e5"
  public-surface-strong: "#e8d5d9"
  public-ink: "#251c20"
  public-muted: "#5c414b"
  public-line: "#d1bbc2"
  public-control: "rgb(74 23 36 / 8%)"
  public-control-hover: "rgb(74 23 36 / 14%)"
  public-deep-wine: "#30111c"
  public-rose: "#d8afb9"
  public-blush: "#ead3d9"
  public-pale-rose: "#f5e9eb"
  opening-surface: "#24131b"
  opening-surface-strong: "#351b26"
  opening-muted: "#e8d7dc"
  footer-muted: "#dfc9d1"
  footer-line: "rgb(247 247 243 / 28%)"
typography:
  display:
    fontFamily: 'Figtree, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(3.6rem, 7.7vw, 7.6rem)"
    fontWeight: 400
    lineHeight: 0.97
    letterSpacing: "-0.04em"
  brand:
    fontFamily: 'Orbitron, Arial, sans-serif'
    fontWeight: 500
  footer-wordmark:
    fontFamily: 'Orbitron, Arial, sans-serif'
    fontSize: "clamp(2rem, 16.2vw, 15.5rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: 'Figtree, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(2.5rem, 4.5vw, 4.5rem)"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  title:
    fontFamily: 'Figtree, "Helvetica Neue", Arial, sans-serif'
    fontSize: "clamp(2rem, 3.6vw, 3.8rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.035em"
  body:
    fontFamily: 'Figtree, "Helvetica Neue", Arial, sans-serif'
    fontSize: "1rem"
    lineHeight: 1.7
  label:
    fontFamily: 'Figtree, "Helvetica Neue", Arial, sans-serif'
    fontSize: "0.8125rem"
    fontWeight: 500
    letterSpacing: "0.05em"
rounded:
  home-square: "0"
  public-button: "0"
  public-nav: "0"
  tracking-field: "0.5rem"
  operational-badge: "1.375rem"
spacing:
  home-mobile-gutter: "1rem"
  home-desktop-gutter: "2rem"
  home-tab-mobile: "1.5rem"
  home-tab-desktop: "clamp(2rem, 4vw, 4rem)"
components:
  button-primary:
    backgroundColor: "{colors.site-control}"
    textColor: "{colors.site-ink}"
    rounded: "{rounded.public-button}"
    height: "3rem"
    padding: "0 1rem"
  button-primary-hover:
    backgroundColor: "{colors.site-control-hover}"
  button-secondary:
    backgroundColor: "{colors.site-control}"
    textColor: "{colors.site-ink}"
    rounded: "{rounded.public-button}"
    height: "3rem"
    padding: "0 1rem"
  button-secondary-hover:
    backgroundColor: "{colors.site-control-hover}"
  button-accent:
    backgroundColor: "{colors.site-control}"
    textColor: "{colors.site-ink}"
    rounded: "{rounded.public-button}"
    height: "3rem"
    padding: "0 1rem"
  button-accent-hover:
    backgroundColor: "{colors.site-control-hover}"
  button-light:
    backgroundColor: "{colors.site-control}"
    textColor: "{colors.site-ink}"
    rounded: "{rounded.public-button}"
    height: "3rem"
    padding: "0 1rem"
  button-light-hover:
    backgroundColor: "{colors.site-control-hover}"
  home-action:
    backgroundColor: "#f7f7f3"
    textColor: "#251c20"
    rounded: "{rounded.home-square}"
    height: "2.125rem"
    padding: "0"
  home-action-hover:
    backgroundColor: "#f1c7cf"
  public-nav:
    backgroundColor: "{colors.site-control}"
    textColor: "{colors.site-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.public-nav}"
    height: "2.125rem"
    padding: "0 1rem"
  public-nav-hover:
    backgroundColor: "{colors.site-control-hover}"
  public-body-action:
    backgroundColor: "{colors.public-control}"
    textColor: "{colors.public-ink}"
    rounded: "{rounded.public-button}"
    height: "3rem"
    padding: "0 1rem"
  public-body-action-hover:
    backgroundColor: "{colors.public-control-hover}"
  status-action:
    backgroundColor: "{colors.status-control}"
    textColor: "{colors.status-ink}"
    rounded: "{rounded.public-button}"
    height: "3rem"
    padding: "0 1rem"
  status-action-hover:
    backgroundColor: "{colors.status-control-hover}"
  home-tab:
    textColor: "{colors.home-muted}"
    rounded: "{rounded.home-square}"
    height: "4.5rem"
    padding: "1rem 1.5rem"
  home-tab-active:
    backgroundColor: "{colors.site-accent}"
    textColor: "{colors.site-ink}"
  home-tab-panel:
    backgroundColor: "{colors.home-inset}"
    textColor: "{colors.home-ink}"
    rounded: "{rounded.home-square}"
    padding: "{spacing.home-tab-desktop}"
  tracking-field:
    backgroundColor: "{colors.site-surface}"
    textColor: "{colors.site-ink}"
    rounded: "{rounded.tracking-field}"
    height: "3rem"
    padding: "0 1rem"
  tracking-field-hero:
    backgroundColor: "{colors.opening-surface}"
    textColor: "{colors.site-ink}"
    rounded: "{rounded.tracking-field}"
    height: "3rem"
    padding: "0 1rem"
  operational-badge:
    backgroundColor: "{colors.operational-primary}"
    textColor: "{colors.operational-primary-foreground}"
    rounded: "{rounded.operational-badge}"
    height: "1.25rem"
    padding: "0.125rem 0.5rem"
---

# Design System: Mobitron

## Overview

**Creative North Star: "Devices. Repairs. Business."**

Mobitron is precise, composed, premium, and practical. Large regular-weight Figtree type, neutral device imagery, translucent controls, restrained maroon details, and controlled spacing establish the public identity. The user-selected Mecha opening guides the homepage; Sharplink segmented controls inform the shared public header and page actions. Their brands and content are not copied.

All public routes share the M-symbol header, square translucent navigation, and square translucent page actions, including booking and customer status. The approved Sharplink adaptation extends the public canvas from carbon and deep wine openings through maroon and rose into warm white, then returns through rose and wine to carbon in the shared footer. Booking and customer status use a pale rose-to-white functional canvas. Staff and admin interfaces retain their existing semantic themes; the public presentation has no device-theme switch.

**Key Characteristics:**
- Confident regular-weight type and real-device subjects.
- The selected broad M symbol and live Orbitron 500 Mobitron wordmark.
- Shared rectangular public navigation with a selected-route square marker in permanently reserved leading space and a single home three-path tab stage.
- Continuous maroon-to-rose-to-white fields, divided footer regions, and a fading Orbitron close.
- Flat tonal separation, hairlines, and motion that can be bypassed.

## Colors

The public palette progresses from carbon and deep wine through maroon, rose, blush, and pale rose to warm white. Root dark tokens remain authoritative for the header, menu, dock, and dark openings; `public-*` frontmatter entries record the `.site-page` and booking overrides.

### Primary

- **Maroon / deep maroon:** logo details, selected path tabs, and semantic form states; public action fills use translucent neutral controls.
- **Accent maroon:** the sliding home-tab selection marker and incumbent semantic accents.
- **Rose focus:** visible keyboard outlines and the desktop selected-route dot, with pale rose on dark heroes and selected tabs.

### Neutral

- **Carbon / graphite:** the root shell, dark header and dock, openings, and footer close.
- **Deep wine / deep maroon / rose / blush / pale rose / warm white:** the public progression uses `#0b0c0d`, `#30111c`, `#681d2a`, `#d8afb9`, `#ead3d9`, `#f5e9eb`, and `#fdfbf9`. These names correspond to normative frontmatter colors; gradients carry their actual stop geometry in the sidecar.
- **Warm ink / opening muted ink:** pale labels and supporting copy within dark openings and call-to-action bands. Their surface reset uses `#24131b` and `#351b26`, keeping tracking fields dark beneath pale text.
- **Public ink / muted wine / public line:** `#251c20`, `#5c414b`, and `#d1bbc2` on the public light body. Pale surface tones are `#f0e3e5` and `#e8d5d9`.
- **Translucent warm-white inset / dark wine / muted wine / rose line:** the home tab stage now sits on the continuous canvas, with a 46% warm-white inset and `#c9aab5` dividers.
- **Translucent control / control hover:** the shared public header and page-action fill pair on dark public surfaces.
- **Public control / control hover:** wine fills at 8% and 14% within light public bodies and the booking wizard.
- **Status control / control hover / status ink:** retained dark tints and ink for the contextual customer bottom bar; the later `.site-page` override gives status page content the public wine pair.
- **White:** labels on selected maroon segments. The mobile dock retains warm labels; the selected icon and label use soft rose #E7BEC9 without a dot.
- **Operational primary / primary foreground:** incumbent light semantic badge tokens; operational dark mode resolves through its existing `.dark` variables.

**The Public Progression Rule.** Resolve each public body to warm white at its actual content end. Keep pale ink on dark openings and the footer, dark wine ink on light bodies, and preserve staff/admin theme boundaries.

## Typography

**Display and body font:** self-hosted Figtree with Helvetica Neue, Arial, and sans-serif fallbacks. Geist Mono remains available for incumbent technical interfaces.

Scale gives headings authority. Home display, section heading, and tab title values are normative in the frontmatter. Display copy is left-aligned; tab headlines use balanced short lines. Body copy generally stays within 66 characters, with shorter widths in the hero and selector. Shared public navigation labels and page-action labels are uppercase.

On mobile the home display becomes `clamp(3.2rem, 12.5vw, 5.5rem)` and tab titles become `2.3rem`. Interior section headings retain their existing `clamp(2.35rem, 5vw, 4.5rem)` scale and `1.02` line height. Brand text is self-hosted Orbitron at weight 500 in the shared header, menu, opening, and footer. The live uppercase wordmark has no decorated O; the selected M symbol is native SVG geometry.

**The Scale Rule.** Preserve regular-weight display typography; use size and space rather than added boldness for public hierarchy.

## Layout

Public content has a maximum width of 90rem. The home frame uses 2rem gutters on desktop and 1rem below 768px. Existing interior routes retain their own responsive gutters and header-clearance rails.

The home hero occupies 100svh beneath an overlaid sticky header. Its large copy sits left over a black-to-burgundy colour field; there is no hero photograph. The burgundy tide stays still while the page scrolls. Every public header is 5.5rem tall at 1024px and above. Below 1024px, public navigation headers use a compact 4.5rem row with the brand and Menu control. The hero reserves 14rem at the bottom for the shared colour field and mobile dock clearance (10rem in the static fallback). Contact and Shop remain grouped beneath the headline.

The home tab stage uses a 5/7 copy/image grid with a 34rem minimum height. Below 768px the panel stacks with the image first (18rem minimum), then copy; all three tab headings remain in a single row. Desktop selector spacing is 6rem vertically and mobile spacing is 3.5rem. The proof becomes a single column on mobile. Its content scrolls naturally at every viewport size; the commitment rows are never pinned.

Below 768px, the fixed mobile rail has four equal destinations: Home, Shop, Repair, and Business. Its square glass segments use a 60% carbon tint (72% on hover/focus) and individual 18px backdrop blur, uppercase 12px labels, and soft rose #E7BEC9 on the selected icon and label without a dot. Tiles are 44px high; the dock slides away on downward scrolling and returns on upward scrolling or near the top. Tiny scroll reversals are ignored; keyboard access and route changes reveal it. Reduced motion removes the slide. The dock wrapper has no fill, border, or blur, letting page content show between and around the buttons. Safe-area insets protect it. Booking and repair-detail routes use contextual controls. Below 1024px, the five header destinations move into the full-screen Menu panel on every public route, including booking and customer status. Booking retains contextual workflow controls beneath the shared header. Customer status uses its contextual bottom action bar without duplicate four-destination tabs. Short desktop viewports below 600px reduce the home heading and top space.

PublicColorCanvas owns one continuous warm-white document backdrop after hydration. Oversized radial carbon/wine fields overlap the transparent opening, dark chapters, and footer; eased masks with curved corners dissolve them through muted rose. Sections never restart the colour wash at their edges. Integrated-hero pages retain the normal-flow `.site-page-canvas` layout wrapper. The homepage retains its dark opening, light path selector, dark commitment sequence, light resources, and dark footer. Transparent bridges provide contrast-safe space between text themes. Content and identity pages use the same shared opening and footer fields. Static gradients remain the no-JavaScript fallback. Booking and status keep their light functional canvas; SEO repair forms share the continuous footer.

The shared footer uses three divided desktop regions with `1.1fr 1fr .8fr` widths. At 1023px and below the lead spans a two-column navigation/contact row; at 639px and below the regions stack, with Back to top beside contact details. The navigation region remains two columns. Resources and business/policy metadata wrap below the regions. Footer top spacing is `clamp(18rem, 25vw, 22rem)` (18rem on small screens) and the oversized wordmark is `clamp(2rem, 16.2vw, 15.5rem)`, becoming `16.2vw` on small screens.

## Elevation & Depth

Home controls and the selection stage are flat: borders, contrasting tones, image crops, and the active maroon segment establish hierarchy. Photography uses directional scrims for legibility. The home hero suppresses the incumbent blurred bottom seam.

Shared desktop navigation is flat, without a frosted wrapper, backdrop blur, or navigation shadow. The scrolled header gains a near-opaque carbon background. The mobile rail has a transparent wrapper and no shadow; backdrop blur is confined to each translucent button so scrolling content remains visible through it. These floating utilities do not establish a card-shadow system. The existing maroon signal field stays clipped to designated dark surfaces, pauses when hidden, and resolves to a still frame for reduced motion.

## Shapes

Public page actions, desktop navigation segments, and home path tabs have square corners. The shared logo uses the selected broad uppercase M with rounded top corners and a flat inner valley beside plain Orbitron 500 wordmark text. Tracking fields, form-selection cards, contextual bar containers, and operational badges retain their incumbent radii. Hairlines divide tab headings, proof rows, supporting lists, and footer directories.

## Components

### Buttons

Public primary, accent, secondary, light, and dark-outline actions share a square silhouette, translucent control fill, uppercase 13px medium labels, and 3rem minimum height. Hover and focus use the translucent hover fill. Primary, accent, secondary, and light active states scale to 0.98; disabled states reduce opacity. Subpage hero actions have a 3.5rem minimum height and a separately bordered square arrow cell. The homepage stacks Contact and Shop directly beneath the headline at all screen sizes: a 160px shared width, 34px rows, and a 4px gap. Header links, Contact and Menu also use 34px visible faces with 5px vertical hit-area extensions. Contact uses a light label with a separate maroon right-arrow cell and opens /contact; translucent Shop opens /shop. The heading and actions scroll together. Within light public bodies and booking, controls use the wine 8%/14% fill pair and dark wine ink. The contextual customer bottom bar retains its existing status tint pair. Keyboard focus remains visible. Form-selection cards retain semantic selected, required, disabled, and completion states.

### Cards / Containers

The home selector is one bordered tab list above one translucent warm-white copy/image stage, not three independent cards. The proof uses three unnumbered hairline rows, each with its existing commitment and a short explanation; GSAP draws the dividers and brings each row into emphasis sequentially. Interior catalogue, resource, service, and operational containers retain their existing forms. Do not propagate homepage panel styles into them.

### Inputs / Fields

Tracking uses a labeled 3rem-high dark field with a border, rounded corners, and maroon focus border/ring plus a pale visible outline. Hero tracking uses the dark wine surface reset beneath pale ink; its button shares the neutral 10%/20% translucent public-action pair. Validation messages stay associated with their field and announce errors. Existing repair forms retain their semantic required, disabled, and completion behavior.

### Chips

Operational badges retain their semantic variants, compact height, and rounded shape. They belong to the existing component library and do not become home navigation segments.

### Navigation

Every public route uses the same header: the M-symbol wordmark at left and Shop, Services, Business, About, and Contact at right. Contact has an adjacent square right-arrow cell; both areas form one link to `/contact`. There is no Explore dropdown. Desktop navigation uses square translucent segments with a moving translucent hover highlight, with Contact joined at its right edge. A small rose circle (6px) precedes the selected destination and accompanies `aria-current`; the dot is decorative and does not replace route-current semantics. The header remains transparent while scrolling, without a border or scroll-progress line. Four masked backdrop layers soften the page from 8px at the very top through 4px, 2px and 1px to a clear lower edge, following the inspected Sharplink header. Header ink and translucent controls adapt to the underlying light or dark content. Booking and customer status use this header as well. All routes retain visible focus and navigation progress feedback. The shared footer has divided company/contact, navigation, and actual configured contact regions, with a back-to-top utility and an oversized wordmark.

Below 1024px, Menu pairs an uppercase label with a square two-line icon cell. It opens a full-screen carbon-to-maroon panel, preserving the brand at the top and replacing the trigger with Close and an X. Five large route links use dashed dividers; Contact retains a right arrow. Existing address, phone, and email sit below the links. Base UI Dialog traps focus, locks background scrolling, handles Escape, and restores trigger focus on close. Selecting a route or resizing back to desktop closes the panel. A 300ms fade, 1100ms background settle, and staggered 650ms link arrivals follow the Sharplink reference; reduced motion shows the complete menu immediately. Small and landscape screens scroll within the panel.

### Home path tabs

Shop, Services, and Business use custom Hairline isometric line figures in their
homepage media slots and matching dedicated page heroes. The selected home hero
adds a connected workbench: devices, repair tools, and a fitted business kit share
one workspace, with the hovered area rising into focus. Home, Shop, Services, and
Business anchor text and actions at the upper left, with interactive artwork
toward the middle-to-bottom right, on desktop, tablet, and mobile. Separate
columns preserve the diagonal composition at every breakpoint. Desktop divides
column space 40%/60% in favour of the artwork. Below 1024px, right-anchored artwork
uses `min(90vw, 42rem)` and a 12rem top margin, increased to 22rem below 768px,
so it occupies the lower hero area while copy and actions stay clear above it.
Hero actions have 34px visible faces. The
tab media uses a warm-white canvas with rose receding strokes and burgundy selection.
Hero hosts use transparent `?surface=hero` canvases, black opaque plates for depth
occlusion, brighter rose lines, and screen blending on the React media wrapper;
the workbench has no floating brand mark. The former dedicated-page inline
figures are removed. Figure source, the unchanged upstream kernel, standalone
benches, visual check sheets and production build are documented in
`design/hairline/README.md`. Hero frames load eagerly; only the selected homepage
path mounts its lazy tab frame. Production hosts enable automatic exploration
on all four figures: workbench, showroom and equipment-case lifts alternate
rest and selection in 3.2-second phases; the repair drawer opens and closes
over 8 seconds with the existing spring. Pointer interaction and keyboard focus
override automatic movement. Arrow keys explore; Escape holds rest until blur
resumes the cycle. The read-out is live only while focused. The public host pauses geometry ticks while scrolling, offscreen, or hidden, and resumes visible figures 160ms after scroll settles. The unchanged kernel removes automatic motion for reduced-motion
users, while direct responses land immediately. Standalone validation benches
retain `ambient: false`. The connected workbench uses default 700ms discrete
tweens with a 20/40/60ms distance-based neighbour stagger. GSAP adds the home
artwork entrance; drawings then travel with the document without extra parallax. Dedicated-page headings reveal over
1 second with `cubic-bezier(.16, 1, .3, 1)` easing; all four hero headings lift
3px and change to pale rose on hover-capable devices. Reduced motion bypasses
these headline effects and the GSAP artwork entrance. These drawings illustrate
services and devices; they do not represent live inventory or repair status.

Shop is selected initially. Base UI provides the tab list, automatic activation on focus, associated panels, and keyboard movement. Inactive panels unmount their frames. A maroon marker translates between equal-width tabs; selected labels turn warm ink and their arrow rotates. Unselected hover uses a slight dark tint. Focus uses maroon against the pale canvas and pale rose within the active maroon segment. Each panel retains one direct route action and its corresponding Hairline figure.

Copy enters over 480ms from a 14px vertical offset, and the parent path stage settles with a small vertical transform. The marker translates over 400ms. Reduced motion removes these transitions; Hairline's springs and tweens land immediately while preserving direct exploration.

### Shared footer

The approved reference adaptation begins warm white, passes through rose and wine, and closes in carbon. Dashed 28% pale dividers frame the three regions and resource row. The lead offers Contact Mobitron and Choose your path; navigation, booking, tracking, help, guides, articles, sitemap, and warranty/returns links use real existing destinations. Address, phone, email, and commercial registration come from the configured business details. No newsletter or social destinations are invented. Pale labels and rose-tinted secondary copy remain legible. The decorative Orbitron 500 MOBITRON wordmark uses a vertical mask from opaque at 30% to 18% at its bottom; its fade introduces no motion.

### Brand opening and scroll

The large decorative M-symbol/wordmark lockup settles into the actual upper-left header-logo bounds as a carbon background wipes upward. The complete opening is about 2.6 seconds, with a 4.5-second visibility fallback. It has no skip button. Wheel, touch, Escape, and Tab finish it immediately; resize also clears it. Anchored entries, restored scroll positions, and reduced motion bypass the opening. Content is rendered first and the intro is hidden until enhanced.

GSAP ScrollTrigger settles/fades the headline and actions, lifts the path stage, progresses through the commitment rows, and lifts resource typography and the footer wordmark. These sequences follow scroll immediately (`scrub: true`), use transforms and opacity, and never pin content. Native scrolling remains in control. Reduced motion bypasses these enhancements and leaves readable static content. Home route entrance animation is disabled to avoid competing with the opening.

### Imagery

The homepage uses no hero image and reuses `public/mobitron/shop-devices-neutral.png`, `service-workbench-neutral.png`, and `business-deployment-neutral.png`. These are incumbent repository assets; original production/licensing provenance is not recorded in this design document. No raster asset was generated for this redesign. Preserve their neutral treatment and focal subjects. Mecha and Sharplink are live craft references, not imported identity assets; the selected M mark is native SVG geometry in `Logo.tsx`, with a reusable asset at `public/mobitron/symbol-03.svg`.

## Do's and Don'ts

### Do:
- **Do** use the approved carbon-to-maroon-to-rose-to-warm-white public progression and share square translucent headers and page actions across public routes.
- **Do** preserve the selected M SVG geometry, plain Orbitron 500 identity text, and self-hosted Figtree content type.
- **Do** keep the existing neutral image assets and deliberate responsive crops.
- **Do** maintain visible focus, automatic keyboard tab activation, and the four mobile dock destinations.
- **Do** make content usable before animation and respect reduced motion.

### Don't:
- **Don't** extend the public gradient palette into staff/admin interfaces; preserve semantic form states and staff controls.
- **Don't** replace honest availability, approval, and scope copy with invented metrics or claims.
- **Don't** introduce decorative dot grids, competing glow fields, or repetitive feature-card matrices.
- **Don't** hijack scrolling or require visitors to finish the brand opening.

Homepage scroll motion uses immediate transform/opacity sequences (`scrub: true`) for the headline, path stage, commitment rows, resource heading, and footer wordmark. The colour tide and Hairline artwork have no scroll parallax; no chapter is pinned. GSAP matchMedia removes spatial sequences for reduced motion; static content and colour chapters remain complete. No Lottie dependency or continuous animation loop was added.

Mobile menu and colour-flow refinement (2026-10-04): the menu uses a 300ms opacity arrival, a top-anchored 1.1s background expansion settle, and 650ms link arrivals delayed 80–300ms. Closing takes 220ms with no stagger delay. The carbon centre blends through burgundy to pale rose/white lower corners; the background has no clipped horizontal wipe. Reduced motion shows the complete composition immediately. Page washes use desaturated intermediate rose stops, 16–28rem homepage bridges, and 12–22rem burgundy-band bridges with matching edge colours. Decorative rules at section boundaries are removed while navigation, list, and footer directory separators remain. Integrated hero support reserves the wash height plus 1rem to keep pale text above the light fade. The footer eases from warm white into wine over 22rem before its carbon close. No continuous background animation or dependency was added.

Shared document backdrop (2026-10-04): PublicColorCanvas owns the hydrated marketing canvas and measures the opening, dark chapters, and footer relative to the shell. Sections remain transparent, so oversized radial carbon/wine fields and eased alpha masks cross their boundaries rather than restarting there. Curved masks lighten the corners earlier, matching Sharplink's oversized transparent gradient-image technique in native CSS. Opening copy stays above the pale fade; the footer ends in full-width carbon. ResizeObserver and a content MutationObserver update only on layout changes, streamed route content, tab content, and font loading; there is no background scroll listener or animation loop. Static section gradients remain a readable no-JavaScript fallback. Booking/status retain their light functional surfaces; SEO repair pages share the footer field under their light forms. The backdrop is identical with reduced motion.

About and Contact now use the shared illustrated hero: About reuses the
connected workbench, Contact has a phone and message tray with discrete lifts
and silent idle exploration. Both align copy/actions upper left and artwork
middle-to-bottom right at all breakpoints, over the continuous opening field.
Existing informational content follows on the light canvas.

The Services hero pairs Hairline's native React Phone (glass, board, battery,
shell) with the existing tool tray. One parent pointer area coordinates both
responses; arrows explore, Escape/blur restore rest. The tab illustration
retains its original static phone. Both hero parts share the rose line palette,
transparent canvas and existing lower-right responsive composition.





## Physically connected hero scenes

Home, Shop, Services, Business and About now use one Hairline SVG scene per hero. Each scene shares a camera, support heights, depth order and animation clock. Laptop bases and phone shells rest directly on the worktop; only lids, phone layers and drawers move from their anchored positions. Business shows one continuous close → transfer into carton → seal → convey sequence, reversible through pointer position. The three independently positioned native React overlay components and their positioning rules were removed. Existing hero typography, actions, burgundy field, tab illustrations and Contact scene are retained.

Browser identity (2026-10-04): `src/app/icon.svg` uses the approved broad M in warm white, with softened corners on a rounded carbon tile. `favicon.ico` supplies 16, 32, 48, 64, and 256px fallbacks; `apple-icon.png` supplies the 180px home-screen icon. Next.js file metadata applies these icons to every route.
