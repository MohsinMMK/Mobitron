import { describe, expect, it } from "vitest";

import { canAccessRole, isAuthorizedRole } from "./roles";

describe("role authorization", () => {
  it("allows admins to access admin tools only", () => {
    expect(canAccessRole("admin", "admin")).toBe(true);
    expect(canAccessRole("technician", "admin")).toBe(false);
  });

  it("allows technicians to access technician tools only", () => {
    expect(canAccessRole("technician", "technician")).toBe(true);
    expect(canAccessRole(null, "technician")).toBe(false);
  });

  it("rejects unknown profile roles", () => {
    expect(isAuthorizedRole("customer")).toBe(false);
    expect(isAuthorizedRole("owner")).toBe(false);
    expect(isAuthorizedRole(null)).toBe(false);
  });
});
