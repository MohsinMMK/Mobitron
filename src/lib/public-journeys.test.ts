import { describe, expect, it } from "vitest";
import { publicPages, relatedPages } from "./public-content";
import { getNextStep, getVisitorJourney } from "./public-journeys";

function stepFor(path: string) {
  const page = publicPages.find((item) => item.path === path);
  if (!page) throw new Error(`Missing test page: ${path}`);
  return getNextStep(page);
}
describe("customer next steps", () => {
  it("keeps related guides inside the reader's buying, repair, or business task", () => {
    for (const page of publicPages.filter((item) => item.group === "Guides")) {
      expect(
        relatedPages(page).every(
          (item) => getVisitorJourney(item) === getVisitorJourney(page),
        ),
      ).toBe(true);
    }
  });
  it("keeps existing repair customers in their request instead of creating another booking", () => {
    expect(stepFor("help/tracking").href).toBe("/track");
    expect(stepFor("help/repair-quotes").href).toBe("/track");
  });
  it("connects advice to the matching customer journey", () => {
    expect(stepFor("blog/before-device-repair").href).toBe("/book");
    expect(stepFor("blog/pre-owned-phone-checklist").href).toBe("/shop");
    expect(stepFor("blog/business-device-brief").copyBrief).toBe(true);
    expect(stepFor("contact").href).toBe("/faq");
    expect(stepFor("help/warranty-aftercare").href).toBe("/contact");
  });
});
