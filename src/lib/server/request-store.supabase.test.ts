// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

const serviceClient = vi.hoisted(() => ({
  rpc: vi.fn(),
}));

vi.mock("./supabase-service", () => ({
  createServiceClient: () => serviceClient,
}));

import { createServerRepairRequest } from "./request-store";

const requestInput = {
  customerName: "Ayesha Rao",
  phone: "+919999999999",
  whatsapp: "+919999999999",
  address: "Banjara Hills, Hyderabad",
  categorySlug: "mobile",
  brandSlug: "samsung",
  modelSlug: "galaxy-s24",
  issueSlug: "screen-repair",
  notes: "Screen cracked.",
  photoUrls: [],
  sourcePath: "/book",
};

describe("Supabase repair request persistence", () => {
  beforeEach(() => {
    serviceClient.rpc.mockReset();
  });

  it("persists the complete repair aggregate through one database RPC", async () => {
    serviceClient.rpc.mockResolvedValue({ error: null });

    const created = await createServerRepairRequest(requestInput);

    expect(serviceClient.rpc).toHaveBeenCalledOnce();
    expect(serviceClient.rpc).toHaveBeenCalledWith(
      "persist_repair_request",
      {
        p_request: expect.objectContaining({
          id: created.id,
          status_token: created.statusToken,
          status: "new",
          customer_name: requestInput.customerName,
        }),
        p_photo_paths: [],
        p_timeline_events: [
          expect.objectContaining({
            repair_request_id: created.id,
            status: "request_received",
            visible_to_customer: true,
          }),
        ],
        p_warranty: null,
      },
    );
  });

  it("surfaces an RPC failure instead of returning an ephemeral request", async () => {
    serviceClient.rpc.mockResolvedValue({
      error: { message: "timeline insert failed" },
    });

    await expect(createServerRepairRequest(requestInput)).rejects.toThrow(
      "Supabase request failed: timeline insert failed",
    );
    expect(serviceClient.rpc).toHaveBeenCalledOnce();
  });
});
