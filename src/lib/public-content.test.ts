import { describe, expect, it } from "vitest";
import {
  contentParent,
  corePublicLinks,
  pagesForHub,
  publicPages,
  relatedPages,
  resourceHubs,
} from "./public-content";
import sitemap from "@/app/sitemap";

describe("public content directory", () => {
  it("keeps authored routes unique and separate from existing workflow routes", () => {
    const paths = [...publicPages, ...resourceHubs, { path: "sitemap" }].map(
      (page) => page.path,
    );
    expect(new Set(paths).size).toBe(paths.length);
    expect(
      paths.some((path) => corePublicLinks.some((link) => link.path === path)),
    ).toBe(false);
    paths.forEach((path) =>
      expect(path).toMatch(/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/),
    );
  });
  it("puts every detail page in search and the XML sitemap without private tracking routes", () => {
    expect(
      pagesForHub("resources").every((page) => page.group === "Guides"),
    ).toBe(true);
    const paths = sitemap().map((entry) => new URL(entry.url).pathname);
    publicPages.forEach((page) => expect(paths).toContain(`/${page.path}`));
    expect(
      paths.some((path) =>
        /^\/(admin|technician|status|login|book)(\/|$)/.test(path),
      ),
    ).toBe(false);
    expect(new Set(paths).size).toBe(paths.length);
  });
  it("keeps guides, blog, support, and company content in separate destinations", () => {
    const guides = pagesForHub("resources");
    expect(guides.length).toBeGreaterThan(0);
    expect(
      guides.some((page) =>
        /^(blog|company|support|faq|about|contact)/.test(page.path),
      ),
    ).toBe(false);
    expect(
      pagesForHub("blog").every((page) => page.path.startsWith("blog/")),
    ).toBe(true);
    const topicGuides = [
      "guides/buying",
      "guides/repairs",
      "guides/business",
    ].flatMap(pagesForHub);
    expect(new Set(topicGuides.map((page) => page.path)).size).toBe(
      topicGuides.length,
    );
    expect(new Set(topicGuides.map((page) => page.path))).toEqual(
      new Set(guides.map((page) => page.path)),
    );
    for (const path of ["about", "support", "faq", "contact"]) {
      expect(
        contentParent(publicPages.find((page) => page.path === path)!),
      ).toBeUndefined();
    }
    expect(
      contentParent(publicPages.find((page) => page.path === "help/tracking")!)
        ?.path,
    ).toBe("/support");
    expect(
      contentParent(
        publicPages.find((page) => page.path === "blog/before-device-repair")!,
      )?.path,
    ).toBe("/blog");
    expect(
      contentParent(publicPages.find((page) => page.path === "why-mobitron")!)
        ?.path,
    ).toBe("/about");
  });
  it("keeps related pages valid and gives every page readable content", () => {
    for (const page of publicPages) {
      expect(page.sections.length).toBeGreaterThanOrEqual(3);
      expect(
        page.sections.every(
          (section) =>
            section.heading &&
            (section.paragraphs.length || section.items?.length),
        ),
      ).toBe(true);
      expect(
        relatedPages(page).every(
          (item) => item.path !== page.path && publicPages.includes(item),
        ),
      ).toBe(true);
    }
  });
});
