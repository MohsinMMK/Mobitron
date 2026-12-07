import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

describe("GET /api/health", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reports ok with the build commit and is never cached", async () => {
    vi.stubEnv("SOURCE_COMMIT", "abc1234");

    const response = GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({
      status: "ok",
      commit: "abc1234",
    });
  });

  it("reports an unknown commit outside a container build", async () => {
    vi.stubEnv("SOURCE_COMMIT", undefined);

    await expect(GET().json()).resolves.toEqual({
      status: "ok",
      commit: "unknown",
    });
  });
});
