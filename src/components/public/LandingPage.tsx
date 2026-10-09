import { HomeResources } from "@/components/public/ContentPages";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { HomeExperience } from "./HomeExperience";
import { HomePathTabs } from "./HomePathTabs";
import { PublicHairlineFigure } from "./PublicHairlineFigure";

const promises = [
  {
    label: "Shop",
    promise: "Availability confirmed",
    detail: "Choose new, checked pre-owned, or accessories. We confirm availability before you decide.",
  },
  {
    label: "Services",
    promise: "Quote before repair",
    detail: "Share the fault, review the quote, and approve the work before repair begins.",
  },
  {
    label: "Business",
    promise: "Scope before rollout",
    detail: "Discuss equipment, quantities, setup, and support before the rollout is agreed.",
  },
] as const;

export function LandingPage() {
  return (
    <HomeExperience>
      <section
        className="mobitron-hero"
        data-signal-surface
        data-testid="hero-band"
        aria-labelledby="home-title"
      >
        <div
          className="mobitron-color-field"
          aria-hidden="true"
        >
          <div className="mobitron-color-tide" data-color-tide />
        </div>
        <div className="mobitron-hero-content">
          <div className="mobitron-hero-composition">
            <div className="mobitron-hero-heading">
              <h1 id="home-title" className="site-display mobitron-hero-title">
                <span className="block overflow-hidden">
                  <span className="block" data-home-line>
                    Devices. Repairs.
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span className="block" data-home-line>
                    Business.
                  </span>
                </span>
              </h1>
              <div className="mobitron-hero-actions" data-hero-actions>
                <Link
                  href="/contact"
                  className="mobitron-hero-action is-primary"
                  data-testid="primary-hero-cta"
                >
                  <span>Contact</span>
                  <span className="mobitron-hero-action-icon" aria-hidden="true">
                    <ArrowRight className="size-[18px]" />
                  </span>
                </Link>
                <Link href="/shop" className="mobitron-hero-action is-secondary">
                  <span>Shop</span>
                </Link>
              </div>
            </div>
            <PublicHairlineFigure path="Mobitron" presentation="hero" />
          </div>

          <span className="mobitron-hero-scroll-cue" aria-hidden="true">
            <span />
            Explore
          </span>
        </div>
      </section>
      <div className="site-page-canvas">
        <section
          id="paths"
          className="mobitron-paths-section"
          aria-labelledby="paths-title"
        >
          <div className="site-frame">
            <div className="mobitron-path-intro">
              <h2 id="paths-title" className="site-section-heading">
                Start here.
              </h2>
              <p className="site-body-copy mt-5 max-w-2xl">
                Mobitron in Al Mansoura, Doha supplies devices and accessories,
                assesses phone, laptop, tablet, and smartwatch repairs, and plans
                business equipment, setup, and support.
              </p>
            </div>

            <HomePathTabs />
          </div>
        </section>

        <div className="mobitron-color-transition to-dark" aria-hidden="true" />
        <section className="mobitron-proof" aria-labelledby="proof-title">
          <div className="mobitron-proof-wash" data-proof-wash aria-hidden="true" />
          <div className="site-frame mobitron-proof-inner">
            <div className="mobitron-proof-copy">
              <h2 id="proof-title" className="site-section-heading">
                Clear before you commit.
              </h2>
              <p className="site-body-copy">
                You know the availability, approval, or scope before work moves
                ahead.
              </p>
            </div>

            <dl className="mobitron-proof-list">
              {promises.map(({ label, promise, detail }) => (
                <div key={label} className="mobitron-proof-row">
                  <span className="mobitron-proof-progress" aria-hidden="true" />
                  <dt>{label}</dt>
                  <dd>
                    <strong>{promise}</strong>
                    <p>{detail}</p>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        <div className="mobitron-color-transition to-light" aria-hidden="true" />
        <HomeResources />
      </div>
    </HomeExperience>
  );
}
