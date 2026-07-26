import {
  ArrowRight,
  BadgeIndianRupee,
  Camera,
  Smartphone,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "How repair booking works",
  description:
    "Choose the device, share the repair details, and review the technician quote before work begins.",
};

const steps = [
  {
    icon: Smartphone,
    title: "Choose your phone",
    detail: "Brand, model, and problem.",
  },
  {
    icon: Camera,
    title: "Share the details",
    detail: "Your area, contact, and optional photos.",
  },
  {
    icon: BadgeIndianRupee,
    title: "Review the quote",
    detail: "Work starts after you approve.",
  },
];

export default function HowItWorksPage() {
  return (
    <main data-page-intro className="bg-white text-[#181d26]">
      <section className="mx-auto max-w-5xl px-4 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
        <div className="max-w-2xl">
          <h1 className="text-balance text-4xl font-normal leading-tight sm:text-5xl">
            Book in 3 steps.
          </h1>
        </div>

        <ol className="mt-10 border-y border-[#dddddd]">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <li
                key={step.title}
                className="grid grid-cols-[3rem_1fr] gap-4 border-b border-[#dddddd] py-6 last:border-b-0 sm:grid-cols-[4rem_1fr_auto] sm:items-center sm:gap-6 sm:py-8"
              >
                <span className="grid size-12 place-items-center rounded-xl bg-[#181d26] text-base font-medium text-white sm:size-14">
                  {index + 1}
                </span>
                <span>
                  <span className="block text-xl font-normal sm:text-2xl">
                    {step.title}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[#41454d]">
                    {step.detail}
                  </span>
                </span>
                <Icon
                  className="hidden size-6 text-[#aa2d00] sm:block"
                  aria-hidden="true"
                />
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16 sm:px-8 sm:pb-24">
        <Link
          href="/book"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#181d26] px-5 text-base font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2 sm:w-auto"
        >
          Start repair
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
