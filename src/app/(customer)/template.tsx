import type { ReactNode } from "react";

import { PageTransition } from "@/components/public/PageTransition";

export default function CustomerTemplate({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <PageTransition>{children}</PageTransition>;
}
