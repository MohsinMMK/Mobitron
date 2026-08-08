import { describe, expect, it } from "vitest";

import {
  adminRequestUpdateSchema,
  completionSchema,
  quoteSchema,
  repairRequestSchema,
  technicianRequestUpdateSchema,
} from "./schemas";

const requestId = "10000000-1000-4000-8000-100000000000";

describe("request schemas", () => {
  it("accepts finite positive repair amounts", () => {
    expect(quoteSchema.parse({ amount: "3200" }).amount).toBe(3200);
    expect(completionSchema.parse({ finalAmount: 3200 }).finalAmount).toBe(
      3200,
    );
  });

  it("bounds customer-controlled repair request fields", () => {
    expect(
      repairRequestSchema.safeParse({
        customerName: "A".repeat(81),
        phone: "9".repeat(10),
        whatsapp: "9".repeat(10),
        address: "Banjara Hills, Hyderabad",
        categorySlug: "mobile",
        brandSlug: "samsung",
        modelSlug: "galaxy-s24",
        issueSlug: "screen-repair",
        sourcePath: "/book",
      }).success,
    ).toBe(false);
  });

  it("rejects negative and non-finite repair amounts", () => {
    expect(quoteSchema.safeParse({ amount: -1 }).success).toBe(false);
    expect(quoteSchema.safeParse({ amount: Infinity }).success).toBe(false);
    expect(
      completionSchema.safeParse({ finalAmount: Number.NaN }).success,
    ).toBe(false);
  });

  it("does not accept a client-supplied technician identity", () => {
    const parsed = technicianRequestUpdateSchema.parse({
      action: "quote",
      requestId,
      amount: 3200,
      technicianId: "10000000-1000-4000-8000-200000000000",
    });
    expect("technicianId" in parsed).toBe(false);

    expect(
      adminRequestUpdateSchema.safeParse({
        action: "assign",
        requestId,
        technicianId: "not-a-uuid",
      }).success,
    ).toBe(false);
  });
});
