import type { Metadata } from "next";

import { StatusTracker } from "@/components/status/StatusTracker";
import { getServerRepairRequestByToken } from "@/lib/server/request-store";
import { getCustomerStatusView } from "@/lib/workflow";

export const metadata: Metadata = {
  title: "Repair status",
  robots: { index: false, follow: false },
};

export default async function StatusPage(props: {
  params: Promise<{ token: string }>;
}) {
  const params = await props.params;
  const request = await getServerRepairRequestByToken(params.token);
  const statusView = request
    ? getCustomerStatusView(request, params.token)
    : null;

  return (
    <StatusTracker
      initialStatusView={statusView}
      sourcePath={`/status/${params.token}`}
    />
  );
}
