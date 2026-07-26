// @vitest-environment node

import { describe, expect, it } from "vitest";

import { consumePublicRateLimit } from "./public-rate-limit";

describe("consumePublicRateLimit", () => {
  it("rejects requests after the configured per-client limit", () => {
    const request = new Request("https://mobitron.test/api/repair-requests", {
      headers: {
        "x-forwarded-for": "203.0.113.44",
        "user-agent": "rate-limit-test",
      },
    });

    expect(consumePublicRateLimit(request, "test", 2, 60_000)).toEqual({
      allowed: true,
    });
    expect(consumePublicRateLimit(request, "test", 2, 60_000)).toEqual({
      allowed: true,
    });
    expect(
      consumePublicRateLimit(request, "test", 2, 60_000).allowed,
    ).toBe(false);
  });
});
