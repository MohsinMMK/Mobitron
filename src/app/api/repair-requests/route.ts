import { repairRequestSchema } from "@/lib/schemas";
import {
  consumePublicRateLimit,
  rateLimitResponse,
} from "@/lib/server/public-rate-limit";
import { createServerRepairRequest } from "@/lib/server/request-store";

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

  const repairRequest = await createServerRepairRequest({
    ...parsed.data,
    photoUrls: [],
  });

  return Response.json(repairRequest, { status: 201 });
}
