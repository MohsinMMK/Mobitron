import { describe, expect, it } from "vitest";
import {
  findRepairPath,
  getBrandsForCategory,
  getGeneratedSeoPages,
  getModelsForSeries,
  getModelSeriesForBrand,
  seededCatalog,
} from "./catalog";

describe("Mobitron catalog", () => {
  it("keeps the v1 catalog detailed across smart-device categories", () => {
    expect(seededCatalog.categories.map((category) => category.slug)).toEqual([
      "mobile",
      "tablet",
      "laptop",
      "watch",
    ]);

    expect(getBrandsForCategory("mobile").map((brand) => brand.slug)).toContain(
      "apple",
    );
    expect(getBrandsForCategory("laptop").map((brand) => brand.slug)).toContain(
      "dell",
    );
    expect(getBrandsForCategory("audio")).toEqual([]);
  });

  it("finds a complete brand-model-issue repair path for the guided wizard", () => {
    const path = findRepairPath({
      categorySlug: "mobile",
      brandSlug: "samsung",
      modelSlug: "galaxy-s24",
      issueSlug: "screen-repair",
    });

    expect(path?.category.name).toBe("Mobile phones");
    expect(path?.brand.name).toBe("Samsung");
    expect(path?.model.name).toBe("Galaxy S24");
    expect(path?.issue.repairMode).toBe("doorstep");
    expect(path?.issue.warrantyDays).toBe(90);
  });

  it("includes representative iPhone models from 17 through 5", () => {
    const applePhoneModels = seededCatalog.models
      .filter(
        (model) =>
          model.categorySlug === "mobile" && model.brandSlug === "apple",
      )
      .map((model) => model.slug);

    expect(applePhoneModels).toEqual(
      expect.arrayContaining([
      "iphone-17",
      "iphone-17-pro",
      "iphone-17-pro-max",
      "iphone-air",
      "iphone-17e",
      "iphone-16",
      "iphone-15",
      "iphone-14",
      "iphone-13",
      "iphone-12",
      "iphone-11",
      "iphone-x",
      "iphone-8",
      "iphone-7",
      "iphone-6",
      "iphone-5",
      ]),
    );
  });

  it("assigns every curated model to a valid brand/category series", () => {
    const seriesKeys = new Set(
      seededCatalog.modelSeries.map(
        (series) =>
          `${series.categorySlug}:${series.brandSlug}:${series.slug}`,
      ),
    );

    for (const model of seededCatalog.models) {
      expect(model.seriesSlug).toBeTruthy();
      expect(
        seriesKeys.has(
          `${model.categorySlug}:${model.brandSlug}:${model.seriesSlug}`,
        ),
      ).toBe(true);
    }
  });

  it("returns ordered series and filtered models for a brand", () => {
    const applePhoneSeries = getModelSeriesForBrand("mobile", "apple");

    expect(applePhoneSeries.map((series) => series.slug)).toEqual([
      "iphone-17",
      "iphone-16",
      "iphone-15",
      "iphone-14",
      "iphone-13",
      "iphone-12",
      "iphone-11",
      "iphone-x",
      "iphone-8",
      "iphone-7",
      "iphone-6",
      "iphone-5",
    ]);

    expect(
      getModelsForSeries("mobile", "apple", "iphone-17").map(
        (model) => model.slug,
      ),
    ).toEqual([
      "iphone-17",
      "iphone-17-pro",
      "iphone-17-pro-max",
      "iphone-air",
      "iphone-17e",
    ]);
  });

  it("generates Hyderabad SEO pages from seeded catalog paths", () => {
    const pages = getGeneratedSeoPages();
    const screenPage = pages.find(
      (page) =>
        page.slug ===
        "hyderabad/mobile/samsung/galaxy-s24/screen-repair",
    );

    expect(screenPage).toMatchObject({
      title: "Samsung Galaxy S24 screen repair in Hyderabad | Mobitron",
      category: "Mobile phones",
      city: "Hyderabad",
      issue: "Screen repair",
    });
    expect(pages.length).toBeGreaterThan(20);
  });
});
