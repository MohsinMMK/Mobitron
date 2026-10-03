import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const baseUrl = new URL(process.argv[2] ?? "http://127.0.0.1:3005");
/** @type {{path: string}[]} */
const pages = JSON.parse(
  await readFile(
    new URL("../src/content/public-pages.json", import.meta.url),
    "utf8",
  ),
);
const routes = [
  "/",
  "/shop",
  "/services",
  "/business",
  "/how-it-works",
  "/book",
  "/track",
  "/login",
  "/resources",
  "/blog",
  "/guides/buying",
  "/guides/repairs",
  "/guides/business",
  "/sitemap",
  "/robots.txt",
  "/sitemap.xml",
  "/doha/mobile/apple/iphone-17/screen-repair",
  ...pages.map((page) => `/${page.path}`),
];
/** @param {string} path */
async function responseFor(path) {
  return fetch(new URL(path, baseUrl), {
    signal: AbortSignal.timeout(30_000),
    redirect: "manual",
  });
}
for (const route of routes) {
  const response = await responseFor(route);
  assert.equal(
    response.status,
    200,
    `${route}: expected 200, received ${response.status}`,
  );
  const body = await response.text();
  assert.ok(body.length, `${route}: empty response`);
  if (!["/robots.txt", "/sitemap.xml"].includes(route)) {
    assert.match(body, /<main[ >]/, `${route}: missing main content`);
  }
}
for (const route of ["/api/admin/requests", "/api/technician/requests"]) {
  const response = await responseFor(route);
  assert.equal(
    response.status,
    401,
    `${route}: anonymous access must be denied`,
  );
}
for (const route of ["/admin", "/technician"]) {
  const response = await responseFor(route);
  assert.ok(
    [307, 308].includes(response.status),
    `${route}: expected login redirect`,
  );
  assert.match(
    response.headers.get("location") ?? "",
    /\/login\?/,
    `${route}: missing login destination`,
  );
}
const sitemap = await (await responseFor("/sitemap.xml")).text();
assert.ok(
  !/<loc>[^<]*\/(?:admin|technician|status|login|book)(?:\/|<)/.test(sitemap),
  "Sitemap must exclude private and workflow routes",
);
const missing = await responseFor("/mobitron-page-that-does-not-exist");
assert.equal(missing.status, 404, "Unknown pages must return 404");
console.log(
  `PASS: ${routes.length} public routes, protected API/page guards, sitemap privacy, and unknown-page handling on ${baseUrl.origin}`,
);
