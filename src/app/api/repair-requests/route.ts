import { findRepairPath } from "@/lib/catalog";
import { repairRequestSchema } from "@/lib/schemas";
import {
  consumePublicRateLimit,
  rateLimitResponse,
} from "@/lib/server/public-rate-limit";
import { createServerRepairRequest } from "@/lib/server/request-store";
import { isSupabaseConfigurationError } from "@/lib/server/supabase-service";

export async function POST(request: Request) {
  const rateLimit = consumePublicRateLimit(
    request,
    "repair-request",
    10,
    10 * 60 * 1000,
  );
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.retryAfterSeconds);
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 32 * 1024) {
    return Response.json({ error: "Request payload is too large" }, { status: 413 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  const parsed = repairRequestSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid repair request", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  if (!findRepairPath(parsed.data)) {
    return Response.json(
      { error: "Unsupported repair selection" },
      { status: 400 },
    );
  }

  try {
    const repairRequest = await createServerRepairRequest({
      ...parsed.data,
      photoUrls: [],
    });

    return Response.json(repairRequest, { status: 201 });
  } catch (error) {
    if (isSupabaseConfigurationError(error)) {
      console.error("Repair request persistence is unavailable", error);
      return Response.json(
        { error: "Repair service is temporarily unavailable" },
        { status: 503 },
      );
    }

    console.error("Failed to create repair request", error);
    return Response.json(
      { error: "Could not create repair request" },
      { status: 500 },
    );
  }
}
