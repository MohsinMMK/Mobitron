import { ExploreTopics } from "@/components/public/ContentPages";
import { ArrowRight, ArrowUpRight, Check, Laptop, Smartphone, Tablet, Watch } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Device repair services",
  description:
    "Book mobile phone, laptop, tablet, and smart watch repair support from Mobitron in Doha, Qatar.",
};

const serviceCategories = [
  { slug: "mobile", title: "Mobile phones", detail: "Screens, batteries, cameras, charging.", icon: Smartphone },
  { slug: "laptop", title: "Laptops", detail: "Diagnostics, displays, keyboards, batteries, upgrades, and software.", icon: Laptop },
  { slug: "tablet", title: "Tablets", detail: "Glass, battery, charging, software.", icon: Tablet },
  { slug: "watch", title: "Smart watches", detail: "Display, battery, controls, connectivity.", icon: Watch },
] as const;

const processPoints = [
  "Tell us the device and the problem",
  "Review the assessment and quote",
  "Approve work before repair begins",
  "Follow progress with your tracking code",
] as const;

export default function ServicesPage() {
  return (
    <main data-page-intro className="site-page">
      <section className="site-integrated-hero site-subpage-hero" data-signal-surface>
        <Image
          src="/mobitron/service-workbench-neutral.png"
          alt="A technician carrying out precision device repair at a clean workbench"
          fill
          priority
          sizes="100vw"
          className="site-subpage-hero-media object-center"
        />
        <div className="site-subpage-hero-scrim" aria-hidden="true" />
        <div className="site-subpage-hero-content">
          <div>
            <p className="site-hero-label">
              Repairs / Doha
            </p>
            <h1 className="site-subpage-hero-title mt-6">
              Repair with clarity.
            </h1>
          </div>

          <div className="site-subpage-hero-support">
            <p className="site-subpage-hero-copy">
              Diagnose. Quote. Repair. Track.
            </p>
            <Link href="/book" className="mobitron-hero-action is-primary">
              <span>Book repair</span>
              <span className="mobitron-hero-action-icon" aria-hidden="true">
                <ArrowUpRight className="size-[18px]" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24" aria-labelledby="service-categories-title">
        <div className="site-frame">
          <div className="max-w-4xl">
            <h2 id="service-categories-title" className="site-section-heading">
              What needs repair?
            </h2>
          </div>

          <ul className="service-category-list mt-10 grid gap-px overflow-hidden rounded-[1.25rem] border border-[var(--site-line)] bg-[var(--site-line)] md:grid-cols-2">
            {serviceCategories.map((service) => {
              const Icon = service.icon;
              return (
                <li key={service.slug} className="bg-[var(--site-surface)]">
                  <Link
                    href={`/book?category=${service.slug}`}
                    className="service-category-link site-focus-ring group flex min-h-64 flex-col justify-between p-6 sm:p-8"
                  >
                    <div className="flex items-start gap-4">
                      <span className="service-category-icon grid size-12 place-items-center rounded-full bg-[var(--site-surface-strong)] text-[var(--site-maroon)]">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-normal tracking-[-0.035em] sm:text-3xl">{service.title}</h3>
                      <p className="mt-3 max-w-sm text-sm leading-6 text-[var(--site-muted)]">{service.detail}</p>
                      <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--site-ink)]">
                        Book repair
                        <ArrowRight className="service-category-arrow size-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="site-maroon-band py-16 text-white sm:py-24">
        <div className="site-frame grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="text-4xl font-normal leading-[0.98] tracking-[-0.04em] sm:text-6xl">Know what happens next.</h2>
          </div>
          <div className="lg:col-span-6">
            <ol className="border-t border-white/25">
              {processPoints.map((point, index) => (
                <li key={point} className="flex gap-4 border-b border-white/25 py-5 text-sm leading-6 sm:text-base">
                  <span className="text-white/65">0{index + 1}</span>
                  <span>{point}</span>
                  <Check className="ml-auto size-4 shrink-0 text-white/65" aria-hidden="true" />
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/how-it-works" className="mobitron-dark-outline-button">See how it works</Link>
              <Link href="/track" className="site-light-button">Track a repair</Link>
            </div>
          </div>
        </div>
      </section>
      <ExploreTopics group="Repairs" />
    </main>
  );
}
