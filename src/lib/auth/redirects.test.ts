import { describe, expect, it } from "vitest";

import { getSafeStaffNextPath } from "./redirects";

describe("getSafeStaffNextPath", () => {
  it("allows local staff destinations", () => {
    expect(getSafeStaffNextPath("/admin?tab=leads")).toBe(
      "/admin?tab=leads",
    );
    expect(getSafeStaffNextPath("/technician/jobs")).toBe("/technician/jobs");
  });

  it("rejects executable, external, and unrelated destinations", () => {
    expect(getSafeStaffNextPath("javascript:alert(1)")).toBe("/admin");
    expect(getSafeStaffNextPath("//example.com/admin")).toBe("/admin");
    expect(getSafeStaffNextPath("/status/private-token")).toBe("/admin");
  });
});
