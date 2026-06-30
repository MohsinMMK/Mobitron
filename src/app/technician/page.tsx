import type { Metadata } from "next";

import { TechnicianDashboard } from "@/components/dashboard/TechnicianDashboard";
import { requireRole } from "@/lib/auth/server";
import { listServerRepairRequests } from "@/lib/server/request-store";

export const metadata: Metadata = {
  title: "Technician portal",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TechnicianPage() {
  await requireRole("technician", "/technician");
  const requests = await listServerRepairRequests();

  return <TechnicianDashboard initialRequests={requests} />;
}
