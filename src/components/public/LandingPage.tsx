import { HomeResources } from "@/components/public/ContentPages";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  PackageSearch,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const paths = [
  {
    title: "Shop",
    detail: "Devices, ready when you are.",
    description: "New, checked pre-owned, and accessories.",
    href: "/shop",
    image: "/mobitron/shop-devices-neutral.png",
    icon: PackageSearch,
    action: "Shop devices",
    className: "lg:col-span-7 lg:row-span-2",
  },
  {
    title: "Services",
    detail: "Repair without the guesswork.",
    description: "Book, approve, and track your repair.",
    href: "/services",
    image: "/mobitron/service-workbench-neutral.png",
    icon: Wrench,
    action: "Book repair",
    className: "lg:col-span-5",
  },
  {
    title: "Business",
    detail: "Technology for your team.",
    description: "Procurement, setup, rollout, and support.",
    href: "/business",
    image: "/mobitron/business-deployment-neutral.png",
    icon: Building2,
    action: "Plan project",
    className: "lg:col-span-5",
  },
] as const;

const promises = [
  ["Shop", "Availability confirmed"],
  ["Services", "Quote before repair"],
  ["Business", "Scope before rollout"],
] as const;

export function LandingPage() {
  return (
    <main className="site-page" data-testid="landing-page">
      <section
        className="mobitron-hero"
        data-signal-surface
        data-testid="hero-band"
        aria-labelledby="home-title"
      >
        <div className="mobitron-hero-visual" data-hero-visual aria-hidden="true" />
        <div className="mobitron-hero-scrim" aria-hidden="true" />
        <div className="mobitron-hero-content">
          <h1 id="home-title" className="site-display mobitron-hero-title">
            <span className="block overflow-hidden">
              <span className="block" data-hero-line>
                Devices. Repairs.
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="block" data-hero-line>
                Business.
              </span>
            </span>
          </h1>

          <div className="mobitron-hero-support" data-hero-support>
            <div className="mobitron-hero-copy">
              <p className="mobitron-hero-location">Technology for Doha.</p>
              <p>Buy, repair, or equip your team.</p>
            </div>
            <div className="mt-6">
              <Link
                href="#paths"
                className="mobitron-hero-action is-primary"
                data-testid="primary-hero-cta"
              >
                <span>Choose what you need</span>
                <span className="mobitron-hero-action-icon" aria-hidden="true">
                  <ArrowUpRight className="size-[18px]" />
                </span>
              </Link>
            </div>
          </div>

          <span className="mobitron-hero-scroll-cue" aria-hidden="true">
            <span />
            Explore
          </span>
        </div>
      </section>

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
            <p className="site-body-copy">
              Choose one path. We’ll keep the next steps clear.
            </p>
          </div>

          <div className="mobitron-path-grid grid lg:grid-cols-12 lg:grid-rows-2">
            {paths.map((path) => {
              const Icon = path.icon;

              return (
                <Link
                  key={path.title}
                  href={path.href}
                  aria-label={`${path.title}: ${path.detail}`}
                  data-path-panel
                  data-signal-surface
                  className={`mobitron-path-panel group ${path.className}`}
                >
                  <Image
                    src={path.image}
                    alt=""
                    fill
                    loading={path.title === "Shop" ? "eager" : undefined}
                    sizes={
                      path.title === "Shop"
                        ? "(min-width: 1024px) 58vw, 100vw"
                        : "(min-width: 1024px) 42vw, 100vw"
                    }
                    className="mobitron-path-media object-cover"
                  />
                  <span className="mobitron-path-overlay" aria-hidden="true" />
                  <span className="mobitron-path-content">
                    <span className="mobitron-path-label">
                      <Icon className="size-4" aria-hidden="true" />
                      {path.title}
                    </span>
                    <span className="mt-3 block max-w-md text-2xl leading-tight text-white sm:text-3xl">
                      {path.detail}
                    </span>
                    <span className="mobitron-path-description">
                      {path.description}
                    </span>
                    <span className="mobitron-path-action">
                      {path.action}
                      <ArrowRight
                        className="mobitron-path-arrow size-4"
                        aria-hidden="true"
                      />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mobitron-proof" aria-labelledby="proof-title">
        <div className="site-frame mobitron-proof-inner">
          <div className="mobitron-proof-copy">
            <p className="site-rule-label">One local team</p>
            <h2 id="proof-title" className="site-section-heading">
              Clear before you commit.
            </h2>
            <p className="site-body-copy">
              You know the availability, approval, or scope before work moves
              ahead.
            </p>
          </div>

          <dl className="mobitron-proof-list">
            {promises.map(([label, promise], index) => (
              <div key={label} className="mobitron-proof-row">
                <dt>
                  <span aria-hidden="true">0{index + 1}</span>
                  {label}
                </dt>
                <dd>{promise}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <HomeResources />
    </main>
  );
}
