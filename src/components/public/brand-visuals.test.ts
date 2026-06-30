import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  getGeneratedSeoPages,
  getModelsForBrand,
  seededCatalog,
} from "@/lib/catalog";
import { brandVisuals } from "./repair-flow-visuals";

type BrandLogoSource = {
  slug: string;
  name: string;
  sourceUrl: string;
  retrievedFrom: string;
};

describe("brand visuals", () => {
  const brandSlugs = Array.from(
    new Set(seededCatalog.brands.map((brand) => brand.slug)),
  ).sort();
  const sourcePath = join(process.cwd(), "public", "brand-logos", "sources.json");

  it("covers every unique catalog brand slug", () => {
    expect(brandSlugs).not.toEqual(
      expect.arrayContaining(["beats", "boat", "bose", "jbl", "sony"]),
    );
    for (const brandSlug of brandSlugs) {
      expect(brandVisuals).toHaveProperty(brandSlug);
    }
  });

  it("references existing local logo files", () => {
    for (const brandSlug of brandSlugs) {
      const visual = brandVisuals[brandSlug as keyof typeof brandVisuals];
      const logoPath = join(process.cwd(), "public", visual.src);

      expect(visual.src).toMatch(/^\/brand-logos\/[a-z0-9-]+\.(svg|png|webp)$/);
      expect(visual.alt).toContain("logo");
      expect(existsSync(logoPath)).toBe(true);
      expectLogoFileContent(logoPath, visual.src);
    }
  });

  it("records an official source URL for every logo", () => {
    expect(existsSync(sourcePath)).toBe(true);

    const sources = JSON.parse(
      readFileSync(sourcePath, "utf8"),
    ) as BrandLogoSource[];

    const sourceSlugs = sources.map((source) => source.slug).sort();
    expect(sourceSlugs).toEqual(expect.arrayContaining(brandSlugs));
    for (const source of sources) {
      expect(source.sourceUrl).toMatch(/^https:\/\//);
      expect(source.retrievedFrom).toMatch(/^https:\/\//);
    }
  });

  it("has at least one curated model for every brand/category pair", () => {
    for (const brand of seededCatalog.brands) {
      expect(getModelsForBrand(brand.categorySlug, brand.slug)).not.toHaveLength(
        0,
      );
    }
  });

  it("generates Hyderabad SEO pages for every curated model", () => {
    const seoPages = getGeneratedSeoPages();

    for (const model of seededCatalog.models) {
      expect(
        seoPages.some((page) =>
          page.slug.includes(
            `hyderabad/${model.categorySlug}/${model.brandSlug}/${model.slug}/`,
          ),
        ),
      ).toBe(true);
    }
  });
});

function expectLogoFileContent(logoPath: string, logoSrc: string) {
  const file = readFileSync(logoPath);

  if (logoSrc.endsWith(".svg")) {
    const text = file.toString("utf8", 0, Math.min(file.length, 512)).trim();
    expect(text).not.toMatch(/^<!doctype html/i);
    expect(text).toMatch(/^<\?xml|^<svg/i);
    return;
  }

  if (logoSrc.endsWith(".png")) {
    expect([...file.subarray(0, 8)]).toEqual([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ]);
    return;
  }

  if (logoSrc.endsWith(".webp")) {
    expect(file.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(file.subarray(8, 12).toString("ascii")).toBe("WEBP");
  }
}
