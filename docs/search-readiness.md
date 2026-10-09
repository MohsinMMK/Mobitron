# Mobitron search publishing contract

Canonical domain: **https://mobitron.in**. XML sitemap:
**https://mobitron.in/sitemap.xml**. Visitor directory: `/sitemap`.

## Page-level policy

The sitemap contains 73 information pages: five core pages, 62 authored detail
pages, five resource directories, and the visitor sitemap. Every information
page is statically rendered with a unique title and description, a self canonical,
matching Open Graph/Twitter metadata, one main landmark and one H1. All are
reachable through crawlable internal links. `src/content/public-pages.json`
is the source of truth for detail-page content and destinations.

The 612 `/doha/:category/:brand/:model/:issue` URLs are retained as device/fault
booking presets. Their repeated request-form content does not provide independent,
model-specific repair evidence. They are crawlable with **noindex, follow** and
excluded from the XML sitemap. Their pages remain usable, and supported preset
combinations are unchanged. Reconsider indexing an individual repair page only
when reviewed, distinctive information for that device and fault is available;
do not manufacture hundreds of articles from these combinations.

`/book`, `/track`, and `/login` have noindex and remain crawlable so search engines
can read that directive. Private `/status/` paths, staff pages, and `/api/` are
excluded from robots discovery and the sitemap. Robots is not access control;
existing authentication guards remain responsible for staff/API access.

The application permanently redirects `www.mobitron.in` to the canonical host.
HTTPS and trailing-slash normalization were observed on the public host. The
existing `/hyderabad/` redirects remain in place. Canonical tags do not establish
ownership of another hostname or guarantee Google's canonical selection.

## Content and structured data

Fifty-eight authored pages replace shared generic paragraphs with topic-specific
questions, comparison criteria, assessment observations, and project requirements.
The homepage explains the actual Doha location and the three customer journeys.
Company contact, CR, and FAQ facts remain sourced from the supplied profile.

JSON-LD describes the visible LocalBusiness, WebSite, information page, article,
FAQ answers, and navigation hierarchy. It adds no invented reviews, ratings,
opening hours, prices, or product inventory. Repair forms no longer declare
`InStock`. Warranty-ineligible diagnosis pages no longer imply a 90-day warranty
in their description. FAQ markup describes the expandable visible answers; it
is not a promise of Google FAQ rich results. JSON-LD escapes `<` before embedding.

The social card is a 1200x630 JPEG derived from existing approved device imagery.
The broad-M symbol, Orbitron 500 typography, animation sources, and business brand
wall are retained. `lastmod` is omitted because no maintained modification-date
field exists; build time is not a content modification date.

## Reproduce the evidence

```sh
npm ci
npm ls --all
npm run check
npm run build
npm start -- --port 3005
node scripts/smoke-check.mjs http://127.0.0.1:3005
node scripts/search-check.mjs http://127.0.0.1:3005 verification/search-local.json
node scripts/smoke-check.mjs https://mobitron.in
node scripts/search-check.mjs https://mobitron.in verification/search-production.json
```

Run the HTTP checks against a fresh production build. The search checker writes
one result per information page, request preset, and public workflow route.
It validates status, canonical, indexing directives, unique metadata, social
metadata, parsed schema, landmarks/headings, sitemap coverage, and incoming
internal links. CI runs both HTTP checkers on Node 22 and 24. Ignored verification
files contain release-specific outputs and browser/Lighthouse captures.

## Account and provider evidence

A successful public crawl proves that the site returns the intended content. It
does not prove Google/Bing indexing, account ownership, field Core Web Vitals,
or a Hostinger security rescan. The separate console owner handles those records.
The console owner added the `mobitron.in` Search Console property during this
audit, but ownership verification remains pending. Its earlier absence from that
account is not evidence that the public site is deindexed. No verification token
or DNS record is invented. Hostinger and Bing account inspection require sign-in.

The inherited dependency repair `627ffe8` resolves Next's `sharp` to 0.35.5 and
all installed `source-map-js` paths to 1.2.2. A clean install and full npm audit
reported zero findings. The Hostinger email's two high findings/544 packages
have not been matched to a provider package list; do not equate that count with
npm's findings or a breach. Confirm a fresh provider scan against the new deployed
commit through the existing Hostinger account. No broad audit-force upgrades,
credentials, security settings, or hosting changes are required by this release.

## Official guidance reviewed

- [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide): useful content and ordinary search eligibility remain the foundation; special AI files are unnecessary for Google.
- [Google canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls): align redirects, canonicals, and sitemap URLs.
- [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): list desired canonical pages and maintain accurate modification dates.
- [Google noindex guidance](https://developers.google.com/search/docs/crawling-indexing/block-indexing): allow crawling where a public noindex directive must be read.
- [Google structured data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies): markup must describe visible, accurate content.
- [Search Console URL Inspection](https://support.google.com/webmasters/answer/9012289): distinguish live accessibility from Google's indexed version.
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a) and [Bing on duplication and AI visibility](https://blogs.bing.com/webmaster/2025/12/Does-Duplicate-Content-Hurt-SEO-and-AI-Search-Visibility/): canonical structure, distinct intent, and useful content support discovery.
- [sharp advisory](https://github.com/advisories/GHSA-wq5f-xc86-pv6w): patched in 0.35.5.
- [source-map-js advisory](https://github.com/advisories/GHSA-68fv-2mgg-jv7q): patched in 1.2.2.

No code change guarantees crawling, indexing, rankings, or AI citations.
