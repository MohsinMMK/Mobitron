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
    detail: "New, pre-owned, and accessories.",
    href: "/shop",
    image: "/mobitron/shop-devices.png",
    alt: "Premium mobile devices arranged for the Mobitron catalogue",
    icon: PackageSearch,
    action: "Browse devices",
    className: "lg:col-span-7 lg:row-span-2",
  },
  {
    title: "Services",
    detail: "Repairs with visible progress.",
    href: "/services",
    image: "/mobitron/service-workbench.png",
    alt: "Precision device repair at a Mobitron workbench",
    icon: Wrench,
    action: "Book a repair",
    className: "lg:col-span-5",
  },
  {
    title: "Business",
    detail: "Procurement and deployment.",
    href: "/business",
    image: "/mobitron/business-deployment.png",
    alt: "Business devices prepared for a company deployment",
    icon: Building2,
    action: "Plan a project",
    className: "lg:col-span-5",
  },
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
                Devices.
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="block" data-hero-line>
                Service.
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="block" data-hero-line>
                Business.
              </span>
            </span>
          </h1>

          <div className="mobitron-hero-support" data-hero-support>
            <p className="max-w-sm text-base leading-7 text-[var(--hero-muted)]">
              Technology for Doha.
            </p>
            <div className="mt-6">
              <Link
                href="#paths"
                className="mobitron-hero-action is-primary"
                data-testid="primary-hero-cta"
              >
                <span>Choose your path</span>
                <span className="mobitron-hero-action-icon" aria-hidden="true">
                  <ArrowUpRight className="size-[18px]" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="paths" className="py-16 sm:py-24" aria-labelledby="paths-title">
        <div className="site-frame">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="site-rule-label">Start here</p>
              <h2 id="paths-title" className="site-section-heading mt-5">
                Choose what you need.
              </h2>
            </div>
            <p className="site-body-copy max-w-md">
              Shop a device, book a repair, or plan a business rollout.
            </p>
          </div>

          <div className="mobitron-path-grid mt-10 grid gap-3 lg:grid-cols-12 lg:grid-rows-2">
            {paths.map((path) => {
              const Icon = path.icon;

              return (
                <Link
                  key={path.title}
                  href={path.href}
                  data-path-panel
                  data-signal-surface
                  className={`mobitron-path-panel group ${path.className}`}
                >
                  <Image
                    src={path.image}
                    alt={path.alt}
                    fill
                    sizes={
                      path.title === "Shop"
                        ? "(min-width: 1024px) 58vw, 100vw"
                        : "(min-width: 1024px) 42vw, 100vw"
                    }
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                  />
                  <span className="mobitron-path-overlay" aria-hidden="true" />
                  <span className="mobitron-path-content">
                    <span className="flex items-center gap-2 text-xs font-semibold text-[#d5b95d]">
                      <Icon className="size-4" aria-hidden="true" />
                      {path.title}
                    </span>
                    <span className="mt-3 block max-w-md text-2xl leading-tight text-white sm:text-3xl">
                      {path.detail}
                    </span>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm text-white/85">
                      {path.action}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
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
    </main>
  );
}
