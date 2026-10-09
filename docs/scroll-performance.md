# Mobitron scroll verification

The homepage path introduction previously had both a CSS view-timeline transform
and GSAP ScrollTrigger controlling its transform. The home-specific CSS animation
is now excluded; the approved GSAP reveal remains. Other pages retain their CSS
reveal. The broad-M branding, Orbitron 500, Hairline figures and business wall are
preserved.

The customer shell previously hit-tested the page and read computed styles from
React's scroll snapshot getter. The getter now returns a cached number, while the
subscription samples foreground colour at most every 100 ms and reconciles once
after scrolling settles. Route changes also resample the foreground. Thresholds
still update on animation frames. The mobile dock caches scroll extent with a
ResizeObserver and writes its visibility/accessibility attributes only when the
state changes.

The decorative particle canvas pauses and hides during a scroll gesture, then
collects surface bounds and resumes after 160 ms of inactivity. Route cleanup
restores visibility, and reduced motion remains supported. There is no synthetic
scroll interception or new animation dependency.

## Before and after

An isolated Chromium browser used 4x CPU throttling, 1440px and 390px viewports,
and the same four-second programmatic down/up scroll after a three-second page
settle. All routes were served by production builds on localhost. Instrumentation
counted `elementsFromPoint`, `getComputedStyle`, and `getBoundingClientRect` calls
only during the active scroll. The source and raw captures are in the ignored
`verification` directory. This is a synthetic comparison, not physical-device
field Core Web Vitals or a claim that every animation frame improved.

| Viewport / page | Hit-tests before → after | Style reads before → after | Geometry reads before → after | Frame interval p95 before → after |
| --- | ---: | ---: | ---: | ---: |
| 1440 / home | 343 → 37 | 347 → 41 | 626 → 0 | 17.4 → 9.3 ms |
| 1440 / business | 357 → 38 | 357 → 38 | 670 → 0 | 24.5 → 9.3 ms |
| 1440 / laptop repair | 410 → 39 | 398 → 37 | 772 → 0 | 17.5 → 9.2 ms |
| 390 / home | 503 → 39 | 507 → 43 | 942 → 0 | 9.3 → 9.2 ms |
| 390 / business | 494 → 39 | 494 → 39 | 932 → 0 | 9.3 → 9.2 ms |
| 390 / laptop repair | 500 → 38 | 491 → 37 | 952 → 0 | 9.2 → 9.3 ms |

The bounded sampling reduces hit-tests/style reads by approximately 89–93%.
Desktop p95 frame intervals improved in these runs; mobile p95 was essentially
unchanged. Sporadic long frames remain, so these measurements do not establish
zero jitter on every device.

Regression tests cover scroll bursts, cached snapshots, route colour resampling,
particle pause/resume, route changes during scrolling, and cleanup. Browser checks
cover native scrolling, navigation, reduced motion, mobile dock state and overflow.

## Guidance

- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/): retain one owner for the scrubbed transform and refresh responsive geometry deliberately.
- [GSAP matchMedia](https://gsap.com/docs/v3/GSAP/gsap.matchMedia/): scope responsive and reduced-motion animation lifecycles.
- [MDN scroll event](https://developer.mozilla.org/en-US/docs/Web/API/Document/scroll_event): scroll events can fire at a high rate; bound expensive work separately from frame scheduling.
- [web.dev animation performance](https://web.dev/articles/animations-guide) and [rendering performance](https://web.dev/articles/rendering-performance): avoid repeated style/layout work and preserve native input behaviour.
