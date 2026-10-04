import type { ReactNode } from "react";

import { CustomerShell } from "@/components/public/CustomerShell";

export default function StatusLayout({ children }: { children: ReactNode }) {
  return <CustomerShell>{children}</CustomerShell>;
}
