import { authorizeApiRole } from "@/lib/auth/server";
import { adminRequestUpdateSchema } from "@/lib/schemas";
import {
  assignServerTechnician,
  completeServerRepairRequest,
  listServerRepairRequestsForStaff,
  quoteServerRepairRequest,
} from "@/lib/server/request-store";

export async function GET() {
  const unauthorized = await authorizeApiRole("admin");
  if (unauthorized) return unauthorized;

  return Response.json(await listServerRepairRequestsForStaff());
}

export async function PATCH(request: Request) {
  const unauthorized = await authorizeApiRole("admin");
  if (unauthorized) return unauthorized;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request" }, { status: 400 });
  }

  const parsed = adminRequestUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: "Invalid request update", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const update = parsed.data;
  let updated = null;

  if (update.action === "assign") {
    updated = await assignServerTechnician(
      update.requestId,
      update.technicianId,
    );
  }

  if (update.action === "quote") {
    updated = await quoteServerRepairRequest(
      update.requestId,
      update.amount,
    );
  }

  if (update.action === "complete") {
    updated = await completeServerRepairRequest(
      update.requestId,
      update.finalAmount,
    );
  }

  if (!updated) {
    return Response.json({ error: "Invalid request update" }, { status: 400 });
  }

  return Response.json(await listServerRepairRequestsForStaff());
}
