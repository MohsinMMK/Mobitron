import type { Metadata } from "next";
import Link from "next/link";

import { TrackRepairForm } from "@/components/public/TrackRepairForm";

export const metadata: Metadata = {
  title: "Track repair",
  description: "Open the private status timeline for a Mobitron repair request.",
  robots: { index: false, follow: false },
};

export default function TrackPage() {
  return (
    <main
      data-page-intro
      className="grid min-h-[calc(100dvh-8rem)] place-items-center bg-white px-4 py-14 text-[#181d26] sm:px-8"
    >
      <section className="w-full max-w-lg">
        <h1 className="text-balance text-4xl font-normal leading-tight sm:text-5xl">
          Track your repair.
        </h1>
        <p className="mt-3 text-pretty text-base leading-7 text-[#41454d]">
          Enter the code from your confirmation.
        </p>

        <div className="mt-8 border-y border-[#dddddd] py-7">
          <TrackRepairForm />
        </div>

        <p className="mt-6 text-sm text-[#41454d]">
          No request yet?{" "}
          <Link
            href="/book"
            className="font-medium text-[#181d26] underline decoration-[#aa2d00] decoration-2 underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00]"
          >
            Book repair
          </Link>
        </p>
      </section>
    </main>
  );
}
