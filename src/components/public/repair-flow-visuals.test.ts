import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { categoryVisuals, issueVisuals } from "./repair-flow-visuals";

const expectedCategorySlugs = ["mobile", "tablet", "laptop", "watch"];
const expectedIssueSlugs = [
  "screen-repair",
  "battery-replacement",
  "charging-port",
  "speaker-mic",
  "camera-repair",
  "keyboard-repair",
  "water-damage",
];

describe("repair flow visuals", () => {
  it("covers the category and issue choices with local branded assets", () => {
    expect(Object.keys(categoryVisuals).sort()).toEqual(
      expectedCategorySlugs.sort(),
    );
    expect(Object.keys(issueVisuals).sort()).toEqual(expectedIssueSlugs.sort());
  });

  it("references existing category photo assets", () => {
    for (const visual of Object.values(categoryVisuals)) {
      expect(visual.src).toMatch(/^\/repair-flow\/category-[a-z0-9-]+\.jpg$/);
      expect(visual.alt).toMatch(/photo/i);

      const assetPath = join(process.cwd(), "public", visual.src);
      expect(existsSync(assetPath)).toBe(true);
    }
  });

  it("references existing device-only issue SVG assets without embedded text", () => {
    for (const visual of Object.values(issueVisuals)) {
      expect(visual.src).toMatch(/^\/repair-flow\/[a-z0-9-]+\.svg$/);
      expect(visual.alt).toBeTruthy();

      const assetPath = join(process.cwd(), "public", visual.src);
      expect(existsSync(assetPath)).toBe(true);
      const svg = readFileSync(assetPath, "utf8").toLowerCase();
      expect(svg).not.toContain("<text");
      expect(svg).not.toContain("mobitron");
      expect(svg).not.toContain("logo");
    }
  });
});
