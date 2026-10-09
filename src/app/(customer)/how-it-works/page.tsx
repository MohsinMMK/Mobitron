import { pageMetadata, pageGraph } from "@/lib/seo";
import { StructuredData } from "@/components/public/StructuredData";
import { ArrowUpRight, Camera, CircleDollarSign, Smartphone } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = pageMetadata('/how-it-works', 'How repair booking works', 'Choose the device, share the repair details, and review the technician quote before work begins.');

const steps = [
  {
    icon: Smartphone,
    title: "Choose your device",
    detail: "Brand, model, and problem.",
  },
  {
    icon: Camera,
    title: "Share the details",
    detail: "Your area, contact, and optional photos.",
  },
  {
    icon: CircleDollarSign,
    title: "Review the quote",
    detail: "Work starts after you approve.",
  },
];

export default function HowItWorksPage() {
  return (
    <main data-page-intro className="site-page">
      <StructuredData graph={pageGraph('/how-it-works', 'How repair booking works', 'Choose the device, share the repair details, and review the technician quote before work begins.')} />
      <section className="site-integrated-hero site-subpage-hero" data-signal-surface>
        <Image
          src="/mobitron/service-workbench-neutral.png"
          alt="A Mobitron technician preparing a device repair"
          fill
          priority
          sizes="100vw"
          className="site-subpage-hero-media object-center"
        />
        <div className="site-subpage-hero-scrim" aria-hidden="true" />
        <div className="site-subpage-hero-content">
          <div>
            <p className="site-hero-label">
              The service path
            </p>
            <h1 className="site-subpage-hero-title mt-6">
            Book in 3 steps.
            </h1>
          </div>

          <div className="site-subpage-hero-support">
            <p className="site-subpage-hero-copy">
              Device. Problem. Quote. Repair.
            </p>
            <Link href="/book" className="mobitron-hero-action is-primary">
              <span>Start repair</span>
              <span className="mobitron-hero-action-icon" aria-hidden="true">
                <ArrowUpRight className="size-[18px]" />
              </span>
            </Link>
          </div>
        </div>
      </section>
      <div className="site-page-canvas">

      <section className="site-frame max-w-5xl py-16 sm:py-24">
        <ol className="border-y border-[var(--site-line)]">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <li
                key={step.title}
                className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[var(--site-line)] py-6 last:border-b-0 sm:grid-cols-[4rem_1fr_auto] sm:items-center sm:gap-6 sm:py-8"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[var(--site-ink)] text-base font-medium text-[var(--site-bg)] sm:size-14">
                  {index + 1}
                </span>
                <span>
                  <span className="block text-xl font-normal sm:text-2xl">
                    {step.title}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[var(--site-muted)]">
                    {step.detail}
                  </span>
                </span>
                <Icon
                  className="hidden size-6 text-[var(--site-maroon)] sm:block"
                  aria-hidden="true"
                />
              </li>
            );
          })}
        </ol>
      </section>
      </div>
    </main>
  );
}
