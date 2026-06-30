import { beforeEach, describe, expect, it } from "vitest";

import { createServerRepairRequest, listServerRepairRequests, resetServerRepairRequests } from "./request-store";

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
    expect(requests[0]).toMatchObject({
      id: created.id,
      customerName: "Ayesha Rao",
      photoUrls: ["repair-photos/lead/front.jpg"],
    });
  });
});
