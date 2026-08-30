import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { TrackRepairForm } from "@/components/public/TrackRepairForm";

export const metadata: Metadata = {
  title: "Track repair",
  description: "Open the private status timeline for a Mobitron repair request.",
  robots: { index: false, follow: false },
};

export default function TrackPage() {
  return (
    <main data-page-intro className="site-page">
      <section className="site-integrated-hero site-subpage-hero" data-signal-surface>
        <Image
          src="/mobitron/service-workbench.png"
          alt="Precision device repair at the Mobitron workbench"
          fill
          priority
          sizes="100vw"
          className="site-subpage-hero-media object-center"
        />
        <div className="site-subpage-hero-scrim" aria-hidden="true" />
        <div className="site-subpage-hero-content">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d7bd70]">
              Repair status
            </p>
            <h1 className="site-subpage-hero-title mt-6">
              Track your repair.
            </h1>
          </div>

          <div className="site-subpage-hero-support">
            <p className="site-subpage-hero-copy">
              Enter your private tracking code.
            </p>
            <div className="w-full max-w-xl border-t border-white/25 pt-6">
              <TrackRepairForm tone="hero" />
              <p className="mt-5 text-sm text-white/65">
                No request yet?{" "}
                <Link
                  href="/book"
                  className="site-focus-ring inline-flex min-h-11 items-center font-medium text-white underline decoration-[var(--site-gold)] decoration-2 underline-offset-4"
                >
                  Book repair
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
