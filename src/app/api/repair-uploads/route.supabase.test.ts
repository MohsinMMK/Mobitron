// @vitest-environment node

import { beforeEach, describe, expect, it, vi } from "vitest";

const requestStore = vi.hoisted(() => ({
  attachServerRepairPhotos: vi.fn(),
  getServerRepairRequestByToken: vi.fn(),
}));
const storageBucket = vi.hoisted(() => ({
  remove: vi.fn(),
  upload: vi.fn(),
}));
const serviceClient = vi.hoisted(() => ({
  storage: {
    from: vi.fn(() => storageBucket),
  },
}));

vi.mock("@/lib/server/request-store", () => requestStore);
vi.mock("@/lib/server/supabase-service", () => ({
  createServiceClient: () => serviceClient,
  isSupabaseConfigurationError: () => false,
}));

import { POST } from "./route";

function multipartUploadRequest(requestId: string, statusToken: string) {
  const boundary = "mobitron-supabase-upload-test-boundary";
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
      "user-agent": "supabase-upload-race-test",
    },
    body,
  });
}

describe("Supabase repair photo upload compensation", () => {
  beforeEach(() => {
    requestStore.attachServerRepairPhotos.mockReset();
    requestStore.getServerRepairRequestByToken.mockReset();
    storageBucket.remove.mockReset();
    storageBucket.upload.mockReset();
    serviceClient.storage.from.mockClear();
  });

  it("removes an uploaded object when another request wins attachment", async () => {
    const requestId = "1e2522ac-99f9-4464-9f59-747aecbb8ef8";
    const statusToken = "mobi_8d567d91708342c1958bf2e3fa91eca2";
    requestStore.getServerRepairRequestByToken.mockResolvedValue({
      id: requestId,
      photoUrls: [],
    });
    requestStore.attachServerRepairPhotos.mockResolvedValue(false);
    storageBucket.upload.mockResolvedValue({ error: null });
    storageBucket.remove.mockResolvedValue({ error: null });

    const response = await POST(
      multipartUploadRequest(requestId, statusToken),
    );

    expect([response.status, await response.json()]).toEqual([
      409,
      { error: "Could not attach photos" },
    ]);
    expect(storageBucket.remove).toHaveBeenCalledOnce();
    expect(storageBucket.remove).toHaveBeenCalledWith([
      expect.stringMatching(
        /^requests\/1e2522ac-99f9-4464-9f59-747aecbb8ef8\/.+-0-damage\.png$/,
      ),
    ]);
  });
});
