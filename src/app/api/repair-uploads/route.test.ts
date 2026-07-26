// @vitest-environment node

import { beforeEach, describe, expect, it } from "vitest";

import {
  createServerRepairRequest,
  listServerRepairRequests,
  resetServerRepairRequests,
} from "@/lib/server/request-store";

import { POST } from "./route";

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

function multipartUploadRequest(
  requestId: string,
  statusToken: string,
  userAgent: string,
) {
  const boundary = "mobitron-upload-test-boundary";
  const encoder = new TextEncoder();
  const prefix = encoder.encode(
    [
      `--${boundary}`,
      'Content-Disposition: form-data; name="requestId"',
      "",
      requestId,
      `--${boundary}`,
      'Content-Disposition: form-data; name="statusToken"',
      "",
      statusToken,
      `--${boundary}`,
      'Content-Disposition: form-data; name="photos"; filename="damage.png"',
      "Content-Type: image/png",
      "",
      "",
    ].join("\r\n"),
  );
  const image = new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00,
  ]);
  const suffix = encoder.encode(`\r\n--${boundary}--\r\n`);
  const body = new Uint8Array(prefix.length + image.length + suffix.length);
  body.set(prefix);
  body.set(image, prefix.length);
  body.set(suffix, prefix.length + image.length);

  return new Request("https://mobitron.test/api/repair-uploads", {
    method: "POST",
    headers: {
      "content-type": `multipart/form-data; boundary=${boundary}`,
      "user-agent": userAgent,
    },
    body,
  });
}

describe("repair photo uploads", () => {
  beforeEach(() => {
    resetServerRepairRequests();
  });

  it("requires the matching request ID and status token", async () => {
    const repairRequest = await createServerRepairRequest(requestInput);

    const response = await POST(
      multipartUploadRequest(
        repairRequest.id,
        "mobi_invalid",
        "upload-invalid-grant-test",
      ),
    );

    expect([response.status, await response.json()]).toEqual([
      403,
      { error: "Invalid upload grant" },
    ]);
  });

  it("attaches a validated image only once", async () => {
    const repairRequest = await createServerRepairRequest(requestInput);

    const response = await POST(
      multipartUploadRequest(
        repairRequest.id,
        repairRequest.statusToken,
        "upload-success-test",
      ),
    );

    expect([response.status, await response.json()]).toEqual([
      200,
      { paths: expect.any(Array) },
    ]);
    expect((await listServerRepairRequests())[0].photoUrls).toHaveLength(1);
  });
});
