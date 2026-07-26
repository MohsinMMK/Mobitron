import type { Metadata } from "next";

import { TechnicianDashboard } from "@/components/dashboard/TechnicianDashboard";
import { requireTechnicianId } from "@/lib/auth/server";
import {
  getServerTechnicianById,
  listServerRepairRequestsForTechnician,
} from "@/lib/server/request-store";

export const metadata: Metadata = {
  title: "Technician portal",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function TechnicianPage() {
  const technicianId = await requireTechnicianId("/technician");
  const [technician, requests] = await Promise.all([
    getServerTechnicianById(technicianId),
    listServerRepairRequestsForTechnician(technicianId),
  ]);

  if (!technician) return null;

  return (
    <TechnicianDashboard
      technician={technician}
      initialRequests={requests}
    />
  );
}
