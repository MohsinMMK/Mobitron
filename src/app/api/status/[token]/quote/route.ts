import {
  consumePublicRateLimit,
  rateLimitResponse,
} from "@/lib/server/public-rate-limit";
import { acceptServerQuoteByToken } from "@/lib/server/request-store";
import { isSupabaseConfigurationError } from "@/lib/server/supabase-service";
import { getCustomerStatusView } from "@/lib/workflow";

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> },
) {
  const rateLimit = consumePublicRateLimit(
    request,
    "quote-acceptance",
    10,
    10 * 60 * 1000,
  );
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.retryAfterSeconds);
  }

  const { token } = await context.params;
  let repairRequest: Awaited<ReturnType<typeof acceptServerQuoteByToken>>;

  try {
    repairRequest = await acceptServerQuoteByToken(token);
  } catch (error) {
    if (isSupabaseConfigurationError(error)) {
      console.error("Quote persistence is unavailable", error);
      return Response.json(
        { error: "Repair service is temporarily unavailable" },
        { status: 503 },
      );
    }

    console.error("Failed to accept repair quote", error);
    return Response.json(
      { error: "The quote could not be accepted" },
      { status: 500 },
    );
  }

  if (!repairRequest) {
    return Response.json(
      { error: "Quote is not available for acceptance" },
      { status: 409 },
    );
  }

  return Response.json(getCustomerStatusView(repairRequest, token));
}
