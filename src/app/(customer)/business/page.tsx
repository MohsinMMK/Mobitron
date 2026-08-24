import { ArrowUpRight, Boxes, ClipboardList, Network, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Business technology projects",
  description:
    "Device procurement, project contracting, deployment, and technology support for companies in Doha, Qatar.",
};

const capabilities = [
  { title: "Procurement", detail: "Devices and systems sourced to your brief.", icon: Boxes },
  { title: "Project contracting", detail: "Scope, quantities, terms, and milestones.", icon: ClipboardList },
  { title: "Deployment", detail: "Preparation, delivery, setup, and handover.", icon: Network },
  { title: "Maintenance", detail: "Support after rollout.", icon: ShieldCheck },
] as const;

const projectSteps = ["Discover", "Scope", "Proposal", "Deploy"] as const;

export default function BusinessPage() {
  return (
    <main data-page-intro className="site-page">
      <section className="site-integrated-hero site-subpage-hero" data-signal-surface>
        <Image
          src="/mobitron/business-deployment.png"
          alt="Business devices prepared for a company deployment in Doha"
          fill
          priority
          sizes="100vw"
          className="site-subpage-hero-media object-center"
        />
        <div className="site-subpage-hero-scrim" aria-hidden="true" />
        <div className="site-subpage-hero-content">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d7bd70]">
              Mobitron for Business
            </p>
            <h1 className="site-subpage-hero-title mt-6">
              Technology,<br />contracted clearly.
            </h1>
          </div>

          <div className="site-subpage-hero-support">
            <p className="site-subpage-hero-copy">
              Procurement, deployment, and support.
            </p>
            <a href="#project-brief" className="mobitron-hero-action is-primary">
              <span>Plan a project</span>
              <span className="mobitron-hero-action-icon" aria-hidden="true">
                <ArrowUpRight className="size-[18px]" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24" aria-labelledby="business-capabilities-title">
        <div className="site-frame">
          <div className="grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="site-rule-label">From requirement to rollout</p>
              <h2 id="business-capabilities-title" className="site-section-heading mt-5">One accountable project path.</h2>
            </div>
            <p className="site-body-copy lg:col-span-5">
              For quantities, systems, or staged delivery.
            </p>
          </div>

          <ul className="mt-12 border-t border-[var(--site-line)]">
            {capabilities.map((capability, index) => {
              const Icon = capability.icon;
              return (
                <li key={capability.title} className="grid gap-5 border-b border-[var(--site-line)] py-7 sm:grid-cols-[4rem_1fr_1.4fr] sm:items-center sm:gap-8 sm:py-9">
                  <span className="grid size-12 place-items-center rounded-full bg-[var(--site-surface-strong)] text-[var(--site-maroon)]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-2xl font-normal tracking-[-0.035em] sm:text-3xl"><span className="mr-3 text-xs text-[var(--site-muted)]">0{index + 1}</span>{capability.title}</h3>
                  <p className="text-sm leading-6 text-[var(--site-muted)] sm:text-base sm:leading-7">{capability.detail}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-y border-[var(--site-line)] bg-[var(--site-surface)] py-16 sm:py-24">
        <div className="site-frame">
          <p className="site-rule-label">Project rhythm</p>
          <ol className="business-project-steps mt-8 grid gap-px overflow-hidden rounded-[1.25rem] border border-[var(--site-line)] bg-[var(--site-line)] sm:grid-cols-2 lg:grid-cols-4">
            {projectSteps.map((step, index) => (
              <li key={step} className="min-h-48 bg-[var(--site-bg)] p-6 sm:p-8">
                <span className="text-xs font-semibold tracking-[0.14em] text-[var(--site-gold-ink)]">0{index + 1}</span>
                <h3 className="mt-16 text-2xl font-normal tracking-[-0.035em]">{step}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="project-brief" className="scroll-mt-28 bg-[var(--site-maroon)] py-16 text-white sm:py-24">
        <div className="site-frame grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">Prepare the brief</p>
            <h2 className="mt-5 text-4xl font-normal leading-[0.98] tracking-[-0.04em] sm:text-6xl">Start with the requirement.</h2>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/70">
              Share products, quantities, locations, timing, and support needs.
            </p>
          </div>
          <div className="border-t border-white/25 pt-6 lg:col-span-5">
            <p className="text-sm leading-6 text-white/75">
              We return a clear proposal.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
