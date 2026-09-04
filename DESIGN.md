# Mobitron Design Language

Updated: 2026-09-04

## Direction

The selected direction is cinematic and product-led: centered device photography, oversized regular-weight grotesk typography, a compact floating navigation unit, strong negative space, and asymmetric editorial sections. It adapts the spatial confidence and product focus of the supplied Blanca Padel reference without copying its identity or content.

## Architecture

- **Home:** cinematic introduction with one action leading to the Shop, Services, and Business selector, followed by a short trust proof. Each decision appears once.
- **Shop:** one destination with anchored New, Certified pre-owned, and Accessories segments.
- **Services:** device-repair selection, quote-first request flow, and tracking.
- **Business:** procurement, contracting, deployment, and maintenance.
- **Track:** direct repair-status utility.

## Color

| Role | Value |
|---|---|
| Background | `#0B0C0D` |
| Surface | `#141517` |
| Ink | `#F7F7F3` |
| Maroon | `#8A293A` |
| Accent maroon | `#7A2636` |

Near-black, graphite, and white carry the dark-only interface. Maroon is the only color accent and is used sparingly for actions, labels, progress, and emphasis. Product photography stays neutral black, graphite, and silver, without maroon or yellow casts. The interface does not follow or store a device theme preference.

## Typography

Figtree is the operating typeface. It is the open, self-hosted geometric-grotesk match for the reference site's commercial Aeonik Pro, preserving its open counters, neutral proportions, and regular-weight display voice without copying licensed font files. Display headings use weight 400, restrained tight tracking, and compact line height; authority comes from scale rather than boldness. Body copy stays restrained at 16–18px with comfortable line height. Uppercase rule labels are small and widely tracked.

## Layout and Rhythm

- Maximum content width: 90rem.
- Page gutters: 16px mobile, 32–40px larger screens.
- Major sections: 64–88px mobile and 96–144px desktop vertical padding, increasing only when the section needs a clearer story break.
- Hero height: approximately 72–100svh depending on page purpose.
- Home uses an asymmetric 7/5 editorial grid; catalogue and business content use structured rows rather than repeated floating cards.
- Borders and surface changes create separation. Shadows are limited to necessary floating UI.

## Components

- **Header:** sticky and transparent over every public image hero. The logo remains on the left rail, contextual actions stay on the right, and navigation occupies a separate frosted capsule in the center on hover or scroll.
- **Desktop content rails:** page content begins after the Mobitron wordmark and ends before contextual header actions, preserving clear whitespace and preventing scrolled content from sitting beneath either header edge.
- **Accent action:** maroon action over neutral photography; light action over maroon.
- **Maroon action:** primary action on neutral site surfaces.
- **Outline action:** secondary action using the dark-system border and ink.
- **Editorial row:** icon or sequence, title, and concise explanation separated by hairlines.
- **Integrated hero:** full-bleed product or service photography begins behind the header with no hard border or radius; the home uses a straight, centered iPhone 17 Pro Max rear view surrounded by negative space. The device stays crisp at every size: localized tonal haze behind the headline plus restrained top, bottom, and corner gradients carry text contrast without any CSS blur.
- **Home path selector:** one asymmetric image composition presents Shop, Services, and Business as equal first-class destinations with direct action labels and concise descriptions of what happens next.
- **Trust proof:** a border-led list explains what Mobitron confirms before a customer commits, without repeating the route decision.
- **Footer:** a dark editorial close with one neutral path action, compact Explore and Repair directories, a back-to-top utility, and an oversized Mobitron wordmark.

## Interaction and Feedback

- The Shop section rail is sticky, tracks the most visible catalogue segment, and keeps its active tab in view on narrow screens.
- Route navigation exposes restrained progress feedback; tracking accepts either a code or pasted status link, and status refresh/quote actions announce completion without racing each other.
- Repair choices use concise selection feedback, directional step transitions, draft restoration, exact photo validation, and explicit required-field semantics.
- Keyboard focus uses pale rose against the dark system. Completion states receive focus, touch targets are at least 44px, and motion never carries essential meaning.

## Motion

Hero type enters in a short CSS stagger while its centered image settles from a subtle scale; a small scroll cue invites discovery, and supported browsers add restrained view-linked settling to the selector and trust proof. Route transitions use a brief opacity change and the repair wizard follows the user’s forward or backward direction. Dark carbon surfaces share one low-contrast maroon signal field with slow wave interference and a small pointer-weighted pulse. The field is clipped to dark surfaces, capped for mobile density, paused when hidden or unnecessary, and rendered as a still frame for `prefers-reduced-motion`. Hero photography dissolves into the next surface through a short blurred gradient seam instead of a hard section edge. Hover movement remains limited to fine pointers, content stays readable before enhancement, reduced-motion preferences resolve to static content, and scrolling is never hijacked.

## Responsive Behavior

Below 768px, navigation becomes a persistent five-destination bottom tab bar for thumb reach; focused booking and repair-detail flows replace it with their own contextual action. The home hero occupies the full small viewport so its primary action rests directly above the mobile tab bar and the path selector begins after the first scroll; other mobile heroes may shorten when their task benefits from exposing following content. Primary actions fill the available width, and dense desktop groupings become compact lists or horizontal snap rails with a visible next-item cue. Cinematic images retain their focal subject through explicit object positioning, safe-area padding protects fixed controls, and every visual review checks the fixed dark presentation at desktop, portrait mobile, and landscape sizes for overflow, hierarchy, focus, and CTA clearance.

## Avoid

- Generic gradient or glow backgrounds.
- Generic decorative dot grids, excessive pills, and identical feature-card matrices. The authored low-contrast signal field is the single approved atmospheric exception on carbon surfaces.
- Fake prices, inventory, reviews, certifications, client logos, or contact details.
- Long marketing prose, unexplained controls, or multiple competing primary actions.
