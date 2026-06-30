import { repairRequestSchema } from "@/lib/schemas";
import { createServerRepairRequest } from "@/lib/server/request-store";

export async function POST(request: Request) {
  const json = await request.json();
  const parsed = repairRequestSchema.safeParse(json);

  if (!parsed.success) {
    return Response.json(
      { error: "Invalid repair request", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const repairRequest = await createServerRepairRequest(parsed.data);

  return Response.json(repairRequest, { status: 201 });
}
