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
The parent task subsequently confirmed authenticated Google Search Console
processing of `https://mobitron.in/sitemap.xml` with 73 discovered pages and Bing
sitemap status **Success**. This closes the earlier Google fetch-error
investigation. Sitemap processing is separate from individual URL indexing,
rankings, query performance, and field Core Web Vitals. These account results
were supplied by the parent/console owner, not inferred from the public crawl.
No further submissions or transport probes are required for that resolved error.

The inherited dependency repair `627ffe8` resolves Next's `sharp` to 0.35.5 and
all installed `source-map-js` paths to 1.2.2. A clean install and full npm audit
reported zero findings. The parent independently confirmed Hostinger's deployed
release `1b42c6e2` and a clean fresh provider security scan. The previous email's
two high findings are historical; its package identity was not established here.
Keep provider scan results separate from npm audit evidence and identify the
deployed commit for each fresh scan. No broad audit-force upgrades, credentials,
security settings, or hosting changes are required by this release.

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

## Sitelinks, search intent and measured baseline

[Google's current sitelink guidance](https://developers.google.com/search/docs/appearance/sitelinks)
says these links are selected automatically when useful for a query. Concise,
informative titles and headings, logical navigation, relevant anchor text and
links from related pages support that selection. There is no setting or schema
that specifies a desired sitelink count. Khanect's reported two sitelinks were
not independently measured in this Mobitron task.

Mobitron's core shop, repairs and business titles include Doha; their canonical,
social and page graphs remain aligned. The footer uses descriptive destination
names. Each service-category card retains its direct booking action and adds a
visible link to its corresponding phone, laptop, tablet or smartwatch information
page. Existing resource, company, FAQ and contact destinations remain distinct.

`docs/search-keyword-map.csv` maps 20 relevant query hypotheses to existing
canonical destinations and an appropriate customer intent. This is qualitative
research, not a search-volume export or rank tracker. Public results reviewed on
9 October 2026 contained repair/service pages, pre-owned device offers and business
procurement pages. These observations establish relevant language and result
types; competitor claims are not Mobitron facts and are not copied into the site.
Results can vary by location, device, language and time. Source examples:
[Doha repair provider](https://www.expertqatar.com/),
[pre-owned device provider](https://revio.me/), and
[Qatar procurement provider](https://www.goworkwize.com/laptop-procurement/qatar).
Priorities reflect Mobitron's supplied capabilities and visitor needs, not
invented volume, difficulty or conversion numbers.

The code/public baseline at `d218394` passed all 73 information pages, 612 noindex
booking presets and 79 smoke-check routes. Local mobile Lighthouse was performance
76, accessibility 100, best practices 100 and SEO 100. These are lab results, not
field Core Web Vitals. Search Console query clicks, impressions, CTR and position
must come from the verified property through the console owner. Preserve the
date range, search type, country, device and query/page filters with each export;
missing metrics are unavailable, not zero. Compare the same filters and equal
periods, allowing time for crawling and search-appearance changes.

The console owner handles sitemap submission and live URL Inspection for the
homepage, `/services`, `/shop`, `/business`, `/contact` and representative repair
information pages. The canonical sitemap is `https://mobitron.in/sitemap.xml`.
Submitting it or requesting indexing does not prove Google has indexed those
URLs. Do not submit the 612 noindex booking presets as desired search results.
Bing's successful sitemap submission is recorded above from parent/console-owner
evidence. This code task does not create verification credentials or operate
authenticated search-console tabs.

## Social identity verification

The repository and public site did not contain an approved Instagram or Facebook
profile URL. Public search surfaced
[`@mobitron_official`](https://www.instagram.com/mobitron_official/) with Doha repair
posts, but the profile fetch was throttled and no match to the approved domain or
phone numbers could be confirmed. It remains a candidate, not a verified identity.
No Facebook profile was confirmed. Owner confirmation or a matching official
domain/contact record is needed before adding either as a visible link or JSON-LD
`sameAs`. Existing phone, WhatsApp, email, map links and social sharing metadata
remain available. A sharing card does not establish ownership of a social account.
Do not adopt the candidate profile's Apple-affiliation, part-origin, warranty or
same-day claims without separate business approval.

## Legitimate backlink opportunities

These are prospective channels, not links obtained or external actions taken:

- **Existing Google Business Profile:** once the owner has verified access, confirm
  the approved website, address and contact details. Google's
  [profile editing guidance](https://support.google.com/business/answer/3039617)
  permits a website and supported social links. A coordinate-only Maps URL is not
  proof that Mobitron owns a verified Business Profile.
- **Qatar Chamber directory:** check an existing company entry and eligibility
  before proposing an accurate update. The Chamber's
  [official directory guidance](https://www.qatarchamber.com/qcci-directory/) and
  [Hukoomi listing service](https://hukoomi.gov.qa/en/services/list-your-business-in-qatar-chamber-s-commercial-and-industrial-directory)
  identify a relevant company-information channel. No membership or listing is
  assumed from the supplied CR number alone.
- **Relevant editorial coverage:** a factual device-buying or repair-preparation
  resource could be considered by local publishers. For example,
  [ILoveQatar's pre-owned electronics guide](https://www.iloveqatar.net/guide/living/buy-pre-owned-used-second-hand-electronics-appliances-phones-laptops-doha)
  covers that category. Inclusion depends on verifiable offerings and the
  publisher's editorial judgment; no submission or outreach has been sent.
- **Real customer or partner references:** publish a useful, permission-backed
  deployment case study only after its scope and results are approved. A partner
  may independently cite it; approved brand artwork is not evidence of a reseller
  relationship or permission to claim one.

No purchased ranking links, automated directory blasts, reciprocal-link schemes,
forum spam or fabricated case studies are part of this work. Review Google's
[link-spam policy](https://developers.google.com/search/docs/essentials/spam-policies#link-spam)
before any separately authorized promotion.
