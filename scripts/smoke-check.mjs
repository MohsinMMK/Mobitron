import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";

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
const heroFigures = new Map([
  ["/", "device-workbench"],
  ["/shop", "device-workbench"],
  ["/services", "repair-workstation"],
  ["/business", "business-dispatch"],
  ["/about", "device-workbench"],
  ["/contact", "message-tray"],
]);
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
  const heroFigure = heroFigures.get(route);
  if (heroFigure) {
    assert.ok(
      body.includes(`/mobitron/figures/${heroFigure}.html?surface=hero`),
      `${route}: missing current hero illustration`,
    );
  }
  if (route === "/contact") {
    for (const number of ["97471517671", "97471517672"]) {
      assert.ok(body.includes(`https://wa.me/${number}`), `Missing WhatsApp link: ${number}`);
    }
  }
}
for (const figure of [
  ...new Set(heroFigures.values()),
  "connected-workbench", "device-showroom", "repair-bench", "business-kit",
]) {
  const assetPath = `/mobitron/figures/${figure}.html`;
  const response = await responseFor(assetPath);
  assert.equal(response.status, 200, `${assetPath}: missing illustration`);
  const expected = await readFile(new URL(`../public${assetPath}`, import.meta.url), "utf8");
  assert.equal(await response.text(), expected, `${assetPath}: deployed asset differs from this release`);
}
for (const icon of ["favicon.ico", "icon.svg", "apple-icon.png"]) {
  const assetPath = `/${icon}`;
  const response = await responseFor(assetPath);
  assert.equal(response.status, 200, `${assetPath}: missing browser icon`);
  const expected = await readFile(new URL(`../src/app/${icon}`, import.meta.url));
  const actual = Buffer.from(await response.arrayBuffer());
  if (icon.endsWith(".png")) {
    // The hosting CDN can losslessly re-encode PNGs; verify their actual pixels.
    const [actualPixels, expectedPixels] = await Promise.all(
      [actual, expected].map((image) => sharp(image).ensureAlpha().raw().toBuffer({ resolveWithObject: true })),
    );
    assert.deepEqual(
      [actualPixels.info.width, actualPixels.info.height],
      [expectedPixels.info.width, expectedPixels.info.height],
      `${assetPath}: deployed icon dimensions differ from this release`,
    );
    assert.ok(actualPixels.data.equals(expectedPixels.data), `${assetPath}: deployed icon pixels differ from this release`);
  } else {
    assert.ok(actual.equals(expected), `${assetPath}: deployed browser icon differs from this release`);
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
  `PASS: ${routes.length} public routes, current hero assets and browser icons, WhatsApp links, protected API/page guards, sitemap privacy, and unknown-page handling on ${baseUrl.origin}`,
);
