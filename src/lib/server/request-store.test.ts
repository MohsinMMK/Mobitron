import { beforeEach, describe, expect, it } from "vitest";

import {
  acceptServerQuoteByToken,
  assignServerTechnician,
  attachServerRepairPhotos,
  completeServerRepairRequest,
  createServerRepairRequest,
  listServerRepairRequests,
  listServerRepairRequestsForTechnician,
  quoteServerRepairRequest,
  resetServerRepairRequests,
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
  photoUrls: ["repair-photos/lead/front.jpg"],
  sourcePath: "/",
};

describe("server request store", () => {
  beforeEach(() => {
    resetServerRepairRequests();
  });

  it("persists public repair submissions in a shared server store", async () => {
    const created = await createServerRepairRequest(requestInput);
    const requests = await listServerRepairRequests();

    expect(created.statusToken).toMatch(/^mobi_/);
    expect(created.statusToken).toMatch(/^mobi_[a-f0-9]{32}$/);
    expect(requests[0]).toMatchObject({
      id: created.id,
      customerName: "Ayesha Rao",
      photoUrls: [],
    });
  });

  it("binds photos and quote acceptance to the request status token", async () => {
    const created = await createServerRepairRequest(requestInput);
    await assignServerTechnician(created.id, "tech-imran");
    const attached = await attachServerRepairPhotos(
      created.id,
      created.statusToken,
      ["repair-photos/lead/front.jpg"],
    );
    expect(attached).toBe(true);
    expect((await listServerRepairRequests())[0].photoUrls).toEqual([
      "repair-photos/lead/front.jpg",
    ]);

    const quoted = await quoteServerRepairRequest(created.id, 3200);
    expect(quoted?.status).toBe("quote_sent");
    expect(
      await completeServerRepairRequest(created.id, 3200),
    ).toBeNull();

    const accepted = await acceptServerQuoteByToken(created.statusToken);
    expect(accepted?.status).toBe("quote_accepted");

    const completed = await completeServerRepairRequest(created.id, 3200);
    expect(completed?.status).toBe("completed");
    expect(
      await completeServerRepairRequest(created.id, 3200),
    ).toBeNull();
  });

  it("does not expose or mutate another technician's assigned request", async () => {
    const created = await createServerRepairRequest(requestInput);
    await assignServerTechnician(created.id, "tech-imran");

    expect(
      await listServerRepairRequestsForTechnician("tech-sana"),
    ).toHaveLength(0);
    expect(
      await quoteServerRepairRequest(created.id, 3200, "tech-sana"),
    ).toBeNull();
  });
});
