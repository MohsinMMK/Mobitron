import type { ReactNode } from "react";

type PageTransitionProps = Readonly<{
  children: ReactNode;
}>;

export function PageTransition({ children }: PageTransitionProps) {
  return <div className="site-page-transition">{children}</div>;
}
