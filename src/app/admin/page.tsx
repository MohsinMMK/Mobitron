import type { Metadata } from "next";

import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { requireRole } from "@/lib/auth/server";
import {
  listServerRepairRequestsForStaff,
  listServerTechnicians,
} from "@/lib/server/request-store";

export const metadata: Metadata = {
  title: "Admin dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireRole("admin", "/admin");
  const [requests, technicians] = await Promise.all([
    listServerRepairRequestsForStaff(),
    listServerTechnicians(),
  ]);

  return (
    <AdminDashboard
      initialRequests={requests}
      initialTechnicians={technicians}
    />
  );
}
