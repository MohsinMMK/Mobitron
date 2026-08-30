import { describe, expect, it } from "vitest";

import {
  getRepairPhotoValidationError,
  maximumRepairPhotoBytes,
} from "./repair-photo-policy";

describe("repair photo policy", () => {
  it("accepts supported images and explains invalid type and size", () => {
    expect(
      getRepairPhotoValidationError(
        new File(["photo"], "damage.jpg", { type: "image/jpeg" }),
      ),
    ).toBeNull();
    expect(
      getRepairPhotoValidationError(
        new File(["photo"], "damage.heic", { type: "image/heic" }),
      ),
    ).toMatch(/JPEG, PNG, or WebP/i);
    expect(
      getRepairPhotoValidationError(
        new File(
          [new Uint8Array(maximumRepairPhotoBytes + 1)],
          "large.png",
          { type: "image/png" },
        ),
      ),
    ).toMatch(/larger than 5 MB/i);
  });
});
