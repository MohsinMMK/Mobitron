import { authorizeApiRole } from "@/lib/auth/server";
import {
  assignServerTechnician,
  completeServerRepairRequest,
  listServerRepairRequests,
  quoteServerRepairRequest,
} from "@/lib/server/request-store";

export async function GET() {
  const unauthorized = await authorizeApiRole("admin");
  if (unauthorized) return unauthorized;

  return Response.json(await listServerRepairRequests());
}

export async function PATCH(request: Request) {
  const unauthorized = await authorizeApiRole("admin");
  if (unauthorized) return unauthorized;

  const body = await request.json();
  const requestId = String(body.requestId ?? "");
  let updated = null;

  if (body.action === "assign") {
    updated = await assignServerTechnician(requestId, String(body.technicianId ?? ""));
  }

  if (body.action === "quote") {
    updated = await quoteServerRepairRequest(
      requestId,
      Number(body.amount),
      String(body.technicianId ?? "admin"),
    );
  }

  if (body.action === "complete") {
    updated = await completeServerRepairRequest(requestId, Number(body.finalAmount));
  }

  if (!updated) {
    return Response.json({ error: "Invalid request update" }, { status: 400 });
  }

  return Response.json(await listServerRepairRequests());
}
