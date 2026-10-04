import type { ReactNode } from "react";
import { PublicHairlineFigure } from "./PublicHairlineFigure";

export function PublicIllustratedHero({
  path,
  title,
  description,
  children,
}: {
  path: "Shop" | "Services" | "Business" | "About" | "Contact";
  title: ReactNode;
  description?: string;
  children: ReactNode;
}) {
  const headingId = `${path.toLowerCase()}-hero-title`;

  return (
    <section
      className="site-integrated-hero site-subpage-hero site-illustrated-hero"
      data-signal-surface
      aria-labelledby={headingId}
    >
      <div className="site-subpage-hero-content site-illustrated-hero-content">
        <div className="site-illustrated-hero-copy">
          <h1 id={headingId} className="site-subpage-hero-title">{title}</h1>
          <div className="site-subpage-hero-support">
            {description && <p className="site-subpage-hero-copy">{description}</p>}
            {children}
          </div>
        </div>
        <PublicHairlineFigure path={path} presentation="hero" />
      </div>
    </section>
  );
}
