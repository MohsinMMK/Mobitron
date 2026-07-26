import { authorizeTechnicianApi } from "@/lib/auth/server";
import { technicianRequestUpdateSchema } from "@/lib/schemas";
import {
  completeServerRepairRequest,
  listServerRepairRequestsForTechnician,
  quoteServerRepairRequest,
} from "@/lib/server/request-store";

export async function GET() {
  const { technicianId, unauthorized } = await authorizeTechnicianApi();
  if (unauthorized) return unauthorized;

  return Response.json(
    await listServerRepairRequestsForTechnician(technicianId),
  );
}

export async function PATCH(request: Request) {
  const { technicianId, unauthorized } = await authorizeTechnicianApi();
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  const parsed = technicianRequestUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request update", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const update = parsed.data;
  let updated = null;

  if (update.action === "quote") {
    updated = await quoteServerRepairRequest(
      update.requestId,
      update.amount,
      technicianId,
    );
  }

  if (update.action === "complete") {
    updated = await completeServerRepairRequest(
      update.requestId,
      update.finalAmount,
      technicianId,
    );
  }

  if (!updated) {
    return Response.json({ error: "Invalid request update" }, { status: 400 });
  }

  return Response.json(
    await listServerRepairRequestsForTechnician(technicianId),
  );
}
