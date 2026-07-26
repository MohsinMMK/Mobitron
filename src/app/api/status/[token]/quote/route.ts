import {
  consumePublicRateLimit,
  rateLimitResponse,
} from "@/lib/server/public-rate-limit";
import { acceptServerQuoteByToken } from "@/lib/server/request-store";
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
  const repairRequest = await acceptServerQuoteByToken(token);
  if (!repairRequest) {
    return Response.json(
      { error: "Quote is not available for acceptance" },
      { status: 409 },
    );
  }

  return Response.json(getCustomerStatusView(repairRequest, token));
}
