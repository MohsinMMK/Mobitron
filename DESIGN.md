# Mobitron Design Language

Updated: 2026-08-31

## Direction

The selected direction is cinematic and product-led: macro device photography, oversized regular-weight grotesk typography, a compact floating navigation unit, strong negative space, and asymmetric editorial sections. It adapts the spatial confidence and product focus of the supplied Blanca Padel reference without copying its identity or content.

## Architecture

- **Home:** cinematic introduction with one neutral action leading to the Shop, Services, and Business path selector. The three paths carry the route-specific actions; redundant Shop or repair promotion blocks are omitted.
- **Shop:** one destination with anchored New, Certified pre-owned, and Accessories segments.
- **Services:** device-repair selection, quote-first request flow, and tracking.
- **Business:** procurement, contracting, deployment, and maintenance.
- **Track:** direct repair-status utility.

## Color

| Role | Light | Dark |
|---|---|---|
| Background | `#F7F7F3` | `#0B0C0D` |
| Surface | `#FFFFFF` | `#141517` |
| Ink | `#0B0C0D` | `#F7F7F3` |
| Maroon | `#681D2A` | `#8A293A` |
| Gold | `#C7A649` | `#D5B95D` |

Maroon is the brand anchor and large emphasis surface. Gold is reserved for precise accents, focus, labels, and primary actions on cinematic surfaces. The interface follows the device color preference on first visit and persists a manual override.

## Typography

Geist is the operating typeface. Display headings use weight 400, very tight tracking, and compact line height; authority comes from scale rather than boldness. Body copy stays restrained at 16–18px with comfortable line height. Uppercase rule labels are small and widely tracked.

## Layout and Rhythm

- Maximum content width: 90rem.
- Page gutters: 16px mobile, 32–40px larger screens.
- Major sections: 64px mobile and 96px desktop vertical padding.
- Hero height: approximately 72–100svh depending on page purpose.
- Home uses an asymmetric 7/5 editorial grid; catalogue and business content use structured rows rather than repeated floating cards.
- Borders and surface changes create separation. Shadows are limited to necessary floating UI.

## Components

- **Header:** sticky and transparent over every public image hero. The logo and theme/shop controls remain on the outer rails, while navigation occupies a separate frosted capsule between them on hover or scroll.
- **Desktop content rails:** page content begins after the Mobitron wordmark and ends before the theme/shop controls, preserving equal whitespace and preventing scrolled content from sitting beneath either header edge.
- **Gold action:** primary action over photography or maroon.
- **Maroon action:** primary action on neutral site surfaces.
- **Outline action:** secondary action using the current theme border and ink.
- **Editorial row:** icon or sequence, title, and concise explanation separated by hairlines.
- **Integrated hero:** full-bleed product or service photography begins behind the header with no hard border or radius; a controlled scrim protects concise overlay copy and actions.
- **Home path selector:** one asymmetric image composition presents Shop, Services, and Business as equal first-class destinations with direct action labels.
- **Footer:** a dark editorial close with one neutral path action, compact Explore and Repair directories, a back-to-top utility, and an oversized Mobitron wordmark.

## Interaction and Feedback

- The Shop section rail is sticky, tracks the most visible catalogue segment, and keeps its active tab in view on narrow screens.
- Route navigation exposes restrained progress feedback; tracking accepts either a code or pasted status link, and status refresh/quote actions announce completion without racing each other.
- Repair choices use concise selection feedback, directional step transitions, draft restoration, exact photo validation, and explicit required-field semantics.
- Keyboard focus uses maroon on light surfaces and gold on permanently dark surfaces. Completion states receive focus, touch targets are at least 44px, and motion never carries essential meaning.

## Motion

Hero type enters in a short CSS stagger while its image settles from a subtle scale; route transitions use a brief opacity change and the repair wizard follows the user’s forward or backward direction. Dark carbon surfaces share one continuous amber signal field: a restrained halftone lattice with slow wave interference, rare pale-gold nodes, and a small pointer-weighted pulse. The field is clipped to dark surfaces, capped for mobile density, paused when hidden or unnecessary, and rendered as a still frame for `prefers-reduced-motion`. Hero photography dissolves into the next surface through a short blurred gradient seam instead of a hard section edge. Hover movement remains limited to fine pointers, and scrolling is never hijacked.

## Responsive Behavior

Below 768px, navigation becomes a persistent five-destination bottom tab bar for thumb reach; focused booking and repair-detail flows replace it with their own contextual action. Mobile heroes shorten enough to reveal the path selector, primary actions fill the available width, and dense desktop groupings become compact lists or horizontal snap rails with a visible next-item cue. Cinematic images retain their focal subject through explicit object positioning, safe-area padding protects fixed controls, and every visual review checks both themes at desktop, portrait mobile, and landscape sizes for overflow, hierarchy, focus, and CTA clearance.

## Avoid

- Generic gradient or glow backgrounds.
- Generic decorative dot grids, excessive pills, and identical feature-card matrices. The authored amber signal field is the single approved atmospheric exception on carbon surfaces.
- Fake prices, inventory, reviews, certifications, client logos, or contact details.
- Long marketing prose, unexplained controls, or multiple competing primary actions.
