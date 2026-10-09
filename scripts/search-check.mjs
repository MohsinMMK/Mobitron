import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

// Read-only public audit. Run after the build, locally and against production.
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3005");
const canonicalOrigin = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mobitron.in";
const reportPath = process.argv[3] ?? "verification/search-audit.json";
const pages = JSON.parse(await readFile(new URL("../src/content/public-pages.json", import.meta.url), "utf8"));
const expected = ["/", "/shop", "/services", "/business", "/how-it-works",
  ...pages.map((page) => `/${page.path}`), "/resources", "/blog", "/guides/buying", "/guides/repairs", "/guides/business", "/sitemap"];
const manifest = JSON.parse(await readFile(new URL("../.next/prerender-manifest.json", import.meta.url), "utf8"));
const requests = Object.keys(manifest.routes).filter((path) => path.startsWith("/doha/"));
assert.equal(requests.length, 612, "Repair URL inventory changed; review indexing policy");

const decode = (text) => text.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&lt;", "<").replaceAll("&gt;", ">");
function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], decode(match[2])]));
}
async function get(path) {
  return fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(30_000) });
}
const sitemapResponse = await get("/sitemap.xml");
assert.equal(sitemapResponse.status, 200);
const sitemap = await sitemapResponse.text();
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1]));
assert.deepEqual(new Set(locations), new Set(expected.map((path) => new URL(path, canonicalOrigin).href)), "Sitemap must exactly match intended canonical information pages");
assert.equal(locations.length, expected.length, "Duplicate sitemap entries");
assert.ok(!sitemap.includes("<lastmod>"), "Do not publish unmaintained modification dates");
const robotsResponse = await get("/robots.txt");
assert.equal(robotsResponse.status, 200);
const robots = await robotsResponse.text();
assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
assert.ok(!/Disallow: \/(?:book|doha|login|track)/.test(robots), "Crawlers must read public noindex directives");
const results = [];
const links = new Set();
const titles = new Set();
const descriptions = new Set();
const failures = [];
const queue = [...expected, ...requests, "/book", "/track", "/login"];
async function audit(path) {
  const response = await get(path);
  const body = await response.text();
  const indexable = expected.includes(path);
  const record = { path, indexable, status: response.status, failures: [] };
  function check(ok, message) { if (!ok) record.failures.push(message); }
  check(response.status === 200, "Expected HTTP 200");
  const metas = [...body.matchAll(/<meta\s[^>]*>/g)].map((match) => attributes(match[0]));
  const meta = (key) => metas.find((item) => item.name === key || item.property === key)?.content;
  record.title = decode(body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
  record.description = meta("description");
  record.robots = meta("robots");
  check(indexable ? !/noindex|none/.test(record.robots ?? "") : /noindex/.test(record.robots ?? ""), "Incorrect indexing directive");
  check(!indexable || !/noindex|none/.test(response.headers.get("x-robots-tag") ?? ""), "HTTP noindex on canonical information page");
  record.canonical = [...body.matchAll(/<link\s[^>]*>/g)].map((match) => attributes(match[0])).find((item) => item.rel === "canonical")?.href;
  if (indexable || path.startsWith("/doha/")) {
    check(Boolean(record.canonical) && new URL(record.canonical).href === new URL(path, canonicalOrigin).href, "Canonical does not match intended URL");
    check(meta("og:url") === record.canonical, "Open Graph URL does not match canonical");
    check(meta("og:description") === record.description, "Open Graph description differs from visible-page metadata");
    check(meta("twitter:description") === record.description, "Twitter description differs from visible-page metadata");
    check(meta("twitter:card") === "summary_large_image", "Missing Twitter card");
    check(Boolean(meta("og:image")), "Missing social image");
  }
  if (indexable) {
    check(Boolean(record.title) && !titles.has(record.title), "Missing or duplicate title");
    check(Boolean(record.description) && !descriptions.has(record.description), "Missing or duplicate description");
    titles.add(record.title); descriptions.add(record.description);
    const dom = new JSDOM(body);
    const doc = dom.window.document;
    check(doc.documentElement.lang === "en", "Incorrect page language");
    check(doc.querySelectorAll("main").length === 1, "Expected one main landmark");
    check(doc.querySelectorAll("h1").length === 1, "Expected one page heading");
    record.words = (doc.querySelector("main")?.textContent ?? "").trim().split(/\s+/).length;
    record.schemaTypes = [];
    for (const script of doc.querySelectorAll('script[type="application/ld+json"]')) {
      const data = JSON.parse(script.textContent);
      check(data["@context"] === "https://schema.org", "Unexpected JSON-LD context");
      record.schemaTypes.push(...data["@graph"].map((item) => item["@type"]));
      check(!/aggregateRating|InStock/.test(script.textContent), "Unverified rating or stock claim");
    }
    check(record.schemaTypes.includes("LocalBusiness") && record.schemaTypes.includes("WebSite"), "Missing company/site graph");
    for (const a of doc.querySelectorAll("a[href]")) {
      const url = new URL(a.getAttribute("href"), base);
      if ([base.origin, canonicalOrigin].includes(url.origin)) links.add(url.pathname);
    }
    dom.window.close();
  }
  if (record.failures.length) failures.push(record);
  results.push(record);
}
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) await audit(queue.shift());
}));
for (const path of links) {
  if (!expected.includes(path) && !["/book", "/track", "/login"].includes(path)) {
    const response = await get(path);
    if (![200, 301, 302, 307, 308].includes(response.status)) failures.push({ path, failures: [`Broken internal link: ${response.status}`] });
  }
}
for (const path of expected.filter((path) => path !== "/")) {
  if (!links.has(path)) failures.push({ path, failures: ["No incoming link from audited public pages"] });
}
const image = await get("/mobitron/social-card.jpg");
assert.equal(image.status, 200, "Missing social card asset");
assert.match(image.headers.get("content-type"), /image\/jpeg/);
const report = { auditedAt: new Date().toISOString(), origin: base.origin, canonicalOrigin,
  informationPages: expected.length, requestPages: requests.length, internalDestinations: links.size,
  failures, pages: results.sort((a, b) => a.path.localeCompare(b.path)) };
await mkdir(new URL("../verification/", import.meta.url), { recursive: true });
await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
assert.equal(failures.length, 0, JSON.stringify(failures, null, 2));
console.log(`PASS: ${expected.length} canonical pages, ${requests.length} noindex request pages, metadata, JSON-LD, heading semantics, sitemap/robots and internal links on ${base.origin}. Report: ${reportPath}`);
