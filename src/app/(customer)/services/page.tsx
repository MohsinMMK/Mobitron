import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  categoryVisuals,
  issueVisuals,
} from "@/components/public/repair-flow-visuals";
import { getIssuesForCategory, seededCatalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Mobile repairs",
  description:
    "Choose a mobile repair issue and start a quote-first Mobitron request in Hyderabad.",
};

const mobileIssues = getIssuesForCategory("mobile");
const otherCategories = seededCatalog.categories.filter(
  (category) => category.slug !== "mobile",
);

export default function ServicesPage() {
  return (
    <main
      data-page-intro
      className="overflow-x-hidden bg-white text-[#181d26]"
    >
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20">
        <div className="max-w-2xl">
          <h1 className="text-balance text-4xl font-normal leading-tight sm:text-5xl">
            What needs fixing?
          </h1>
        </div>

        <ul className="scrollbar-hidden -mx-4 mt-9 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {mobileIssues.map((issue, index) => {
            const visual =
              issueVisuals[issue.slug as keyof typeof issueVisuals];

            return (
              <li
                key={issue.slug}
                className="min-w-[78vw] snap-start sm:min-w-0"
              >
                <Link
                  href={`/book?category=mobile&issue=${issue.slug}`}
                  aria-label={`Book ${issue.name.toLowerCase()}`}
                  className="flex min-h-64 h-full flex-col overflow-hidden rounded-xl border border-[#dddddd] bg-white transition-colors active:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
                >
                  <span className="relative flex-1 bg-[#f8fafc]">
                    {visual ? (
                      <Image
                        src={visual.src}
                        alt=""
                        fill
                        priority={index === 0}
                        sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 78vw"
                        className="object-contain p-5"
                      />
                    ) : null}
                  </span>
                  <span className="flex min-h-20 items-center justify-between gap-3 border-t border-[#dddddd] px-4 py-3">
                    <span>
                      <span className="block text-base font-medium">
                        {issue.name}
                      </span>
                      <span className="mt-1 block text-sm capitalize text-[#41454d]">
                        {issue.repairMode}
                      </span>
                    </span>
                    <ArrowRight
                      className="size-5 shrink-0 text-[#aa2d00]"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="border-y border-[#dddddd] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-normal">Another device?</h2>
            </div>
            <Link
              href="/book"
              className="hidden min-h-11 items-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2 sm:inline-flex"
            >
              Start
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
            {otherCategories.map((category) => {
              const visual =
                categoryVisuals[
                  category.slug as keyof typeof categoryVisuals
                ];

              return (
                <li key={category.slug}>
                  <Link
                    href={`/book?category=${category.slug}`}
                    aria-label={`Book a ${category.name.toLowerCase()} repair`}
                    className="flex min-h-32 flex-col overflow-hidden rounded-xl border border-[#dddddd] bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2 sm:min-h-48"
                  >
                    <span className="relative min-h-20 flex-1 bg-[#f8fafc]">
                      {visual ? (
                        <Image
                          src={visual.src}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 30vw, 32vw"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="border-t border-[#dddddd] px-2 py-3 text-center text-xs font-medium sm:px-4 sm:text-sm">
                      {category.name}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </main>
  );
}
