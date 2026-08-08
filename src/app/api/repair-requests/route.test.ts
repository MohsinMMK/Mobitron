// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

const validRepairRequest = {
  customerName: "Ayesha Rao",
  phone: "+919999999999",
  whatsapp: "+919999999999",
  address: "Banjara Hills, Hyderabad",
  categorySlug: "mobile",
  brandSlug: "samsung",
  modelSlug: "galaxy-s24",
  issueSlug: "screen-repair",
  notes: "Screen cracked.",
  sourcePath: "/book",
};

describe("repair request API availability", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns 503 instead of an ephemeral tracking token in production", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");

    const response = await POST(
      new Request("https://mobitron.test/api/repair-requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "user-agent": "production-config-test",
        },
        body: JSON.stringify(validRepairRequest),
      }),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({
      error: "Repair service is temporarily unavailable",
    });
  });

  it("rejects repair combinations outside the supported catalog", async () => {
    const response = await POST(
      new Request("https://mobitron.test/api/repair-requests", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "user-agent": "invalid-catalog-test",
        },
        body: JSON.stringify({
          ...validRepairRequest,
          modelSlug: "not-a-real-model",
        }),
      }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "Unsupported repair selection",
    });
  });
});
