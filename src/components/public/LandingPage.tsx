"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  PackageSearch,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

const paths = [
  {
    title: "Shop",
    detail: "New, pre-owned, and accessories.",
    href: "/shop",
    image: "/mobitron/shop-devices.png",
    alt: "Premium mobile devices arranged for the Mobitron catalogue",
    icon: PackageSearch,
    className: "lg:col-span-7 lg:row-span-2",
  },
  {
    title: "Services",
    detail: "Repairs with visible progress.",
    href: "/services",
    image: "/mobitron/service-workbench.png",
    alt: "Precision device repair at a Mobitron workbench",
    icon: Wrench,
    className: "lg:col-span-5",
  },
  {
    title: "Business",
    detail: "Procurement and deployment.",
    href: "/business",
    image: "/mobitron/business-deployment.png",
    alt: "Business devices prepared for a company deployment",
    icon: Building2,
    className: "lg:col-span-5",
  },
] as const;

const shopSegments = [
  { label: "New", href: "/shop#new" },
  { label: "Certified pre-owned", href: "/shop#pre-owned" },
  { label: "Accessories", href: "/shop#accessories" },
] as const;

export function LandingPage() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (typeof window.matchMedia !== "function") return;

      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline({ defaults: { ease: "power4.out" } });

        timeline
          .from("[data-hero-line]", {
            yPercent: 45,
            stagger: 0.08,
            duration: 0.72,
          })
          .from(
            "[data-hero-support]",
            { y: 16, duration: 0.42 },
            "-=0.34",
          )
          .from(
            "[data-hero-visual]",
            { scale: 1.04, duration: 0.9, ease: "power3.out" },
            0,
          );

        gsap.from("[data-path-panel]", {
          y: 22,
          duration: 0.58,
          stagger: 0.08,
          ease: "power4.out",
        });
      });

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <main ref={rootRef} className="site-page" data-testid="landing-page">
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
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/shop"
                className="mobitron-hero-action is-primary"
                data-testid="primary-hero-cta"
              >
                <span>Explore the shop</span>
                <span className="mobitron-hero-action-icon" aria-hidden="true">
                  <ArrowUpRight className="size-[18px]" />
                </span>
              </Link>
              <Link
                href="/book"
                className="mobitron-hero-action mobitron-hero-secondary"
              >
                <span>Book a repair</span>
                <span className="mobitron-hero-action-icon" aria-hidden="true">
                  <ArrowUpRight className="size-[18px]" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24" aria-labelledby="paths-title">
        <div className="site-frame">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="site-rule-label">Choose your path</p>
              <h2 id="paths-title" className="site-section-heading mt-5">
                Choose one clear path.
              </h2>
            </div>
            <p className="site-body-copy max-w-md">Shop, repair, or plan a business rollout.</p>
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
                      Explore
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

      <section className="border-y border-[var(--site-line)] bg-[var(--site-surface)] py-16 sm:py-24">
        <div className="site-frame grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="site-rule-label">The shop</p>
            <h2 className="site-section-heading mt-5">New. Pre-owned. Accessories.</h2>
          </div>
          <nav aria-label="Shop departments" className="divide-y divide-[var(--site-line)] border-y border-[var(--site-line)]">
            {shopSegments.map((segment) => (
              <Link
                key={segment.label}
                href={segment.href}
                className="group flex min-h-20 items-center justify-between gap-5 text-xl sm:text-2xl"
              >
                {segment.label}
                <ArrowRight
                  className="size-5 text-[var(--site-gold-ink)] transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="bg-[var(--site-maroon-strong)] py-16 text-white sm:py-24">
        <div className="site-frame grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="flex items-center gap-2 text-sm text-[#e0c86e]">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Repair progress stays visible
            </p>
            <h2 className="mt-5 max-w-3xl text-[clamp(2.5rem,5.5vw,5rem)] font-normal leading-[1.02] tracking-[-0.04em] text-balance">
              Expert repairs. Clear progress.
            </h2>
          </div>
          <div>
            <p className="max-w-md text-base leading-7 text-white/74">
              Approve the quote. Track every step.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/book" className="site-gold-button">
                Book a repair
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/track" className="mobitron-dark-outline-button">
                Track repair
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
