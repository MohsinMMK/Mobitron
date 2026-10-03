import { ExploreTopics } from "@/components/public/ContentPages";
import { ArrowUpRight, Boxes, ClipboardList, Network, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import { BusinessBriefAction } from "@/components/public/BusinessBriefAction";

export const metadata: Metadata = {
  title: "Business technology projects",
  description:
    "Device procurement, project contracting, deployment, and technology support for companies in Doha, Qatar.",
};

const capabilities = [
  { title: "Procurement", detail: "Laptops, desktops, IT equipment, and accessories sourced to your brief.", icon: Boxes },
  { title: "Project contracting", detail: "Scope, quantities, terms, and milestones.", icon: ClipboardList },
  { title: "Deployment", detail: "Workstation preparation, user configuration, approved software, and handover.", icon: Network },
  { title: "Maintenance", detail: "Repair coordination, office upgrades, peripheral replacement, and ongoing assistance by agreed scope.", icon: ShieldCheck },
] as const;

const projectSteps = ["Discover", "Scope", "Proposal", "Deploy"] as const;

export default function BusinessPage() {
  return (
    <main data-page-intro className="site-page">
      <section className="site-integrated-hero site-subpage-hero" data-signal-surface>
        <Image
          src="/mobitron/business-deployment-neutral.png"
          alt="Business devices prepared for a company deployment in Doha"
          fill
          priority
          sizes="100vw"
          className="site-subpage-hero-media object-center"
        />
        <div className="site-subpage-hero-scrim" aria-hidden="true" />
        <div className="site-subpage-hero-content">
          <div>
            <p className="site-hero-label">
              Business / Doha
            </p>
            <h1 className="site-subpage-hero-title mt-6">
              Business technology,<br />{" "}clearly delivered.
            </h1>
          </div>

          <div className="site-subpage-hero-support">
            <p className="site-subpage-hero-copy">
              Procurement, deployment, and support.
            </p>
            <a href="#business-capabilities" className="mobitron-hero-action is-primary">
              <span>Explore services</span>
              <span className="mobitron-hero-action-icon" aria-hidden="true">
                <ArrowUpRight className="size-[18px]" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section id="business-capabilities" className="scroll-mt-28 py-16 sm:py-24" aria-labelledby="business-capabilities-title">
        <div className="site-frame">
          <div className="max-w-4xl">
            <h2 id="business-capabilities-title" className="site-section-heading">From requirement to rollout.</h2>
            <p className="site-body-copy mt-5">For quantities, systems, or staged delivery.</p>
          </div>

          <ul className="mt-12 border-t border-[var(--site-line)]">
            {capabilities.map((capability) => {
              const Icon = capability.icon;
              return (
                <li key={capability.title} className="grid gap-5 border-b border-[var(--site-line)] py-7 sm:grid-cols-[4rem_1fr_1.4fr] sm:items-center sm:gap-8 sm:py-9">
                  <span className="grid size-12 place-items-center rounded-full bg-[var(--site-surface-strong)] text-[var(--site-maroon)]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-2xl font-normal tracking-[-0.035em] sm:text-3xl">{capability.title}</h3>
                  <p className="text-sm leading-6 text-[var(--site-muted)] sm:text-base sm:leading-7">{capability.detail}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-surface)] py-16 sm:py-24">
        <div className="site-frame">
          <p className="site-rule-label">Project steps</p>
          <ol className="business-project-steps mt-8 grid gap-px overflow-hidden rounded-[1.25rem] border border-[var(--site-line)] bg-[var(--site-line)] sm:grid-cols-2 lg:grid-cols-4">
            {projectSteps.map((step, index) => (
              <li key={step} className="min-h-48 bg-[var(--site-bg)] p-6 sm:p-8">
                <span className="text-xs font-semibold tracking-[0.14em] text-[var(--site-accent-ink)]">0{index + 1}</span>
                <h3 className="mt-16 text-2xl font-normal tracking-[-0.035em]">{step}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="site-maroon-band py-16 text-white sm:py-24">
        <div className="site-frame max-w-4xl">
          <h2 className="text-4xl font-normal leading-[0.98] tracking-[-0.04em] sm:text-6xl">Prepare your brief.</h2>
          <p className="mt-5 max-w-2xl text-base leading-7 text-white/75">
            Products, quantities, locations, timing, and support. We return a clear proposal.
          </p>
          <BusinessBriefAction />
        </div>
      </section>
      <ExploreTopics group="Business" />
    </main>
  );
}
