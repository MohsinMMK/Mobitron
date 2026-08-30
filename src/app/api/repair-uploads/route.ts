import {
  consumePublicRateLimit,
  rateLimitResponse,
} from "@/lib/server/public-rate-limit";
import {
  attachServerRepairPhotos,
  getServerRepairRequestByToken,
} from "@/lib/server/request-store";
import {
  createServiceClient,
  isSupabaseConfigurationError,
} from "@/lib/server/supabase-service";
import {
  getRepairPhotoValidationError,
  maximumRepairPhotoBytes,
  maximumRepairPhotos,
} from "@/lib/repair-photo-policy";

const bucket = "repair-photos";
const maximumRequestBytes = 16 * 1024 * 1024;

type RepairStorageClient = NonNullable<
  ReturnType<typeof createServiceClient>
>;

async function removeUploadedObjects(
  supabase: RepairStorageClient,
  objectPaths: string[],
) {
  if (objectPaths.length === 0) return;

  try {
    const { error } = await supabase.storage.from(bucket).remove(objectPaths);
    if (!error) return;

    console.error("Failed to clean up repair photo objects", {
      error,
      objectPaths,
    });
  } catch (error) {
    console.error("Repair photo cleanup request failed", {
      error,
      objectPaths,
    });
  }
}

function hasAllowedImageSignature(bytes: Uint8Array) {
  const isJpeg =
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;
  const isPng =
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a;
  const isWebp =
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";

  return isJpeg || isPng || isWebp;
}

async function validateImage(file: File) {
  if (getRepairPhotoValidationError(file)) {
    return false;
  }

  const signature = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  return hasAllowedImageSignature(signature);
}

export async function POST(request: Request) {
  const rateLimit = consumePublicRateLimit(
    request,
    "repair-upload",
    5,
    10 * 60 * 1000,
  );
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.retryAfterSeconds);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maximumRequestBytes) {
    return Response.json({ error: "Upload payload is too large" }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: "Invalid upload request" }, { status: 400 });
  }

  const requestId = String(formData.get("requestId") ?? "");
  const statusToken = String(formData.get("statusToken") ?? "");
  const files = formData
    .getAll("photos")
    .filter((value): value is File => typeof value !== "string");

  if (files.length === 0 || files.length > maximumRepairPhotos) {
    return Response.json(
      { error: `Upload between one and ${maximumRepairPhotos} images` },
      { status: 400 },
    );
  }

  let repairRequest: Awaited<
    ReturnType<typeof getServerRepairRequestByToken>
  >;

  try {
    repairRequest = await getServerRepairRequestByToken(statusToken);
  } catch (error) {
    if (isSupabaseConfigurationError(error)) {
      console.error("Repair photo persistence is unavailable", error);
      return Response.json(
        { error: "Repair service is temporarily unavailable" },
        { status: 503 },
      );
    }

    console.error("Failed to validate repair photo upload", error);
    return Response.json(
      { error: "Could not validate the upload" },
      { status: 500 },
    );
  }

  if (
    !repairRequest ||
    repairRequest.id !== requestId ||
    repairRequest.photoUrls.length > 0
  ) {
    return Response.json({ error: "Invalid upload grant" }, { status: 403 });
  }

  const validationResults = await Promise.all(files.map(validateImage));
  if (validationResults.some((isValid) => !isValid)) {
    return Response.json(
      {
        error: `Only JPEG, PNG, or WebP images up to ${
          maximumRepairPhotoBytes / 1024 / 1024
        } MB are supported`,
      },
      { status: 400 },
    );
  }

  const supabase = createServiceClient();
  const objectPaths: string[] = [];
  const storedPaths: string[] = [];

  if (!supabase) {
    const demoPaths = files.map((file, index) => {
      const safeName = file.name
        .slice(0, 120)
        .replace(/[^a-zA-Z0-9._-]/g, "-");
      return `demo/${Date.now()}-${index}-${safeName}`;
    });
    const updated = await attachServerRepairPhotos(
      requestId,
      statusToken,
      demoPaths,
    );
    return updated
      ? Response.json({ paths: demoPaths })
      : Response.json({ error: "Could not attach photos" }, { status: 409 });
  }

  for (const [index, file] of files.entries()) {
    const safeName = file.name
      .slice(0, 120)
      .replace(/[^a-zA-Z0-9._-]/g, "-");
    const objectPath = `requests/${requestId}/${crypto.randomUUID()}-${index}-${safeName}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(objectPath, file, { contentType: file.type, upsert: false });

    if (error) {
      await removeUploadedObjects(supabase, objectPaths);
      return Response.json({ error: "Photo upload failed" }, { status: 500 });
    }

    objectPaths.push(objectPath);
    storedPaths.push(`${bucket}/${objectPath}`);
  }

  let updated = null;
  try {
    updated = await attachServerRepairPhotos(
      requestId,
      statusToken,
      storedPaths,
    );
  } catch (error) {
    console.error("Failed to attach uploaded repair photos", error);
    await removeUploadedObjects(supabase, objectPaths);
    return Response.json({ error: "Could not attach photos" }, { status: 500 });
  }

  if (!updated) {
    await removeUploadedObjects(supabase, objectPaths);
    return Response.json({ error: "Could not attach photos" }, { status: 409 });
  }

  return Response.json({ paths: storedPaths });
}
