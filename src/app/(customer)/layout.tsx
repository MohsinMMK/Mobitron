import type { ReactNode } from "react";

import { CustomerShell } from "@/components/public/CustomerShell";
import { StructuredData } from "@/components/public/StructuredData";
import { businessGraph } from "@/lib/seo";

export default function CustomerLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <CustomerShell><StructuredData graph={businessGraph()} />{children}</CustomerShell>;
}
