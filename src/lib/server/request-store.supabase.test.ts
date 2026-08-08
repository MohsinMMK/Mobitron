// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

const serviceClient = vi.hoisted(() => ({
  rpc: vi.fn(),
}));

vi.mock("./supabase-service", () => ({
  createServiceClient: () => serviceClient,
}));

import {
  attachServerRepairPhotos,
  createServerRepairRequest,
} from "./request-store";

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

  it("attaches photos through a single compare-and-set RPC", async () => {
    serviceClient.rpc.mockResolvedValue({ data: true, error: null });

    await expect(
      attachServerRepairPhotos(
        "1e2522ac-99f9-4464-9f59-747aecbb8ef8",
        "mobi_8d567d91708342c1958bf2e3fa91eca2",
        [
          "repair-photos/requests/1e2522ac-99f9-4464-9f59-747aecbb8ef8/photo.jpg",
        ],
      ),
    ).resolves.toBe(true);
    expect(serviceClient.rpc).toHaveBeenCalledWith("attach_repair_photos", {
      p_request_id: "1e2522ac-99f9-4464-9f59-747aecbb8ef8",
      p_status_token: "mobi_8d567d91708342c1958bf2e3fa91eca2",
      p_photo_paths: [
        "repair-photos/requests/1e2522ac-99f9-4464-9f59-747aecbb8ef8/photo.jpg",
      ],
    });
  });

  it("reports a rejected duplicate attachment without overwriting photos", async () => {
    serviceClient.rpc.mockResolvedValue({ data: false, error: null });

    await expect(
      attachServerRepairPhotos(
        "1e2522ac-99f9-4464-9f59-747aecbb8ef8",
        "mobi_8d567d91708342c1958bf2e3fa91eca2",
        [
          "repair-photos/requests/1e2522ac-99f9-4464-9f59-747aecbb8ef8/photo.jpg",
        ],
      ),
    ).resolves.toBe(false);
  });
});
