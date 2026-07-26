"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ArrowRight,
  BatteryCharging,
  Check,
  ChevronRight,
  MonitorSmartphone,
  PlugZap,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

gsap.registerPlugin(useGSAP);

const repairOptions = [
  {
    label: "Screen",
    issue: "screen-repair",
    cta: "Repair screen",
    status: "Screen repair",
    mode: "Doorstep",
    accent: "#f5e9d4",
    icon: MonitorSmartphone,
  },
  {
    label: "Battery",
    issue: "battery-replacement",
    cta: "Replace battery",
    status: "Battery replacement",
    mode: "Doorstep",
    accent: "#a8d8c4",
    icon: BatteryCharging,
  },
  {
    label: "Charging",
    issue: "charging-port",
    cta: "Fix charging",
    status: "Charging repair",
    mode: "Doorstep",
    accent: "#f4d35e",
    icon: PlugZap,
  },
  {
    label: "Not sure",
    issue: "",
    cta: "Start diagnosis",
    status: "Device diagnosis",
    mode: "We’ll identify it",
    accent: "#e0e2e6",
    icon: Wrench,
  },
] as const;

const deviceCategories = [
  {
    label: "Laptops",
    category: "laptop",
    image: "/repair-flow/category-laptop-desk.jpg",
    alt: "Laptops arranged on a repair desk",
    className:
      "col-span-2 min-h-72 md:col-span-1 md:row-span-2 md:min-h-[560px]",
  },
  {
    label: "Tablets",
    category: "tablet",
    image: "/repair-flow/category-tablet-device.jpg",
    alt: "Tablet ready for repair",
    className: "min-h-52 md:min-h-0",
  },
  {
    label: "Smart watches",
    category: "watch",
    image: "/repair-flow/category-smartwatch.jpg",
    alt: "Smartwatch worn on a wrist",
    className: "min-h-52 md:min-h-0",
  },
] as const;

const repairSteps = [
  { number: "1", title: "Pick", detail: "Device + issue" },
  { number: "2", title: "Approve", detail: "Quote on WhatsApp" },
  { number: "3", title: "Repair", detail: "Doorstep or pickup" },
] as const;

const progressSteps = [
  { label: "Requested", complete: true },
  { label: "Quote ready", complete: true },
  { label: "Repair visit", complete: false },
  { label: "Done", complete: false },
] as const;

export function LandingPage() {
  const rootRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const selectedRepair =
    repairOptions.find((repair) => repair.label === selectedLabel) ?? null;
  const bookingHref = selectedRepair?.issue
    ? `/book?category=mobile&issue=${selectedRepair.issue}`
    : "/book?category=mobile";
  const StatusIcon = selectedRepair?.icon ?? Wrench;

  useGSAP(
    () => {
      const canAnimate =
        typeof window.matchMedia === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!canAnimate) return;

      const timeline = gsap.timeline({
        defaults: { ease: "power4.out" },
      });

      timeline
        .from("[data-hero-copy]", {
          y: 28,
          duration: 0.62,
        })
        .from(
          "[data-repair-option]",
          {
            x: 14,
            duration: 0.42,
            stagger: 0.055,
          },
          "-=0.34",
        )
        .from(
          imageRef.current,
          {
            scale: 1.065,
            duration: 0.82,
            ease: "power3.out",
          },
          "-=0.48",
        )
        .from(
          statusRef.current,
          {
            y: 16,
            duration: 0.4,
          },
          "-=0.32",
        );
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      if (!selectedRepair) return;

      const canAnimate =
        typeof window.matchMedia === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!canAnimate) return;

      gsap.fromTo(
        imageRef.current,
        { scale: 1.022 },
        {
          scale: 1,
          duration: 0.48,
          ease: "power3.out",
        },
      );
      gsap.fromTo(
        statusRef.current,
        { y: 9, autoAlpha: 0.72 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.3,
          ease: "power4.out",
          clearProps: "transform,opacity,visibility",
        },
      );
    },
    { scope: rootRef, dependencies: [selectedLabel] },
  );

  useGSAP(
    () => {
      const canAnimate =
        typeof window.matchMedia === "function" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        typeof window.IntersectionObserver === "function";
      if (!canAnimate) return;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const section = entry.target as HTMLElement;
            const motionGroup = section.dataset.motionSection;

            if (motionGroup === "devices") {
              gsap.from(section.querySelectorAll("[data-device-tile]"), {
                y: 20,
                duration: 0.52,
                stagger: 0.07,
                ease: "power4.out",
              });
            }

            if (motionGroup === "process") {
              gsap.from(section.querySelectorAll("[data-process-step]"), {
                x: 16,
                duration: 0.46,
                stagger: 0.08,
                ease: "power4.out",
              });
            }

            if (motionGroup === "tracking") {
              gsap.from(section.querySelector("[data-track-line]"), {
                scaleY: 0,
                transformOrigin: "top",
                duration: 0.68,
                ease: "power3.out",
              });
            }

            observer.unobserve(section);
          });
        },
        { threshold: 0.18 },
      );

      rootRef.current
        ?.querySelectorAll<HTMLElement>("[data-motion-section]")
        .forEach((section) => observer.observe(section));

      return () => observer.disconnect();
    },
    { scope: rootRef },
  );

  return (
    <main
      ref={rootRef}
      className="min-h-screen bg-white text-[#181d26]"
      data-testid="landing-page"
    >
      <section
        className="mx-auto max-w-7xl px-4 pb-10 pt-4 sm:px-8 sm:pb-16 sm:pt-10"
        data-testid="hero-band"
      >
        <div className="overflow-hidden rounded-xl bg-[#aa2d00] lg:grid lg:min-h-[650px] lg:grid-cols-[0.86fr_1.14fr]">
          <div className="flex flex-col justify-center px-5 py-10 text-white sm:p-10 lg:p-14">
            <div data-hero-copy>
              <h1 className="max-w-3xl text-[clamp(3rem,5.2vw,5.5rem)] font-normal leading-[0.96] tracking-[-0.035em] text-balance">
                Phone repair, at your door.
              </h1>
              <p className="mt-5 max-w-md text-base leading-7 text-white/88 text-pretty">
                Choose the issue. Approve the quote.
              </p>
            </div>

            <div className="mt-8">
              <p className="text-sm font-medium text-white/80">What happened?</p>
              <div
                className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
                role="group"
                aria-label="Choose a repair issue"
              >
                {repairOptions.map((repair) => {
                  const active = selectedLabel === repair.label;

                  return (
                    <button
                      key={repair.label}
                      type="button"
                      aria-pressed={active}
                      data-repair-option
                      onClick={() => setSelectedLabel(repair.label)}
                      className={`min-h-11 rounded-xl border px-4 text-sm font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] ${
                        active
                          ? "border-white bg-white text-[#181d26]"
                          : "border-white/35 bg-transparent text-white hover:border-white/70 hover:bg-white/10"
                      }`}
                    >
                      {repair.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7">
              <Link
                className="group inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-[#181d26] px-6 text-base font-medium text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#aa2d00]"
                data-testid="primary-hero-cta"
                href={bookingHref}
              >
                {selectedRepair?.cta ?? "Start repair"}
                <ArrowRight
                  className="size-4 transition-transform duration-150 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
              <span className="inline-flex items-center gap-2">
                <Check className="size-4" aria-hidden="true" />
                Quote first
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Eligible warranty
              </span>
            </div>
          </div>

          <div className="relative min-h-[420px] overflow-hidden bg-[#fcab79] sm:min-h-[540px] lg:min-h-full">
            <Image
              ref={imageRef}
              src="/repair-flow/category-mobile-phones.jpg"
              alt="Mobile phones ready for repair"
              fill
              priority
              unoptimized
              sizes="(min-width: 1024px) 56vw, 100vw"
              className="object-cover"
            />

            <div
              ref={statusRef}
              className="absolute bottom-4 left-4 flex min-h-16 items-center gap-3 rounded-xl px-4 py-3 text-[#181d26] sm:bottom-6 sm:left-6"
              style={{ backgroundColor: selectedRepair?.accent ?? "#ffffff" }}
              aria-live="polite"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#181d26] text-white">
                <StatusIcon className="size-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-medium">
                  {selectedRepair?.status ?? "Doorstep phone repair"}
                </span>
                <span className="mt-0.5 block text-xs text-[#41454d]">
                  {selectedRepair?.mode ?? "Hyderabad"}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        className="border-y border-[#dddddd] bg-[#f8fafc] py-12 sm:py-20"
        data-motion-section="devices"
        aria-labelledby="device-coverage-title"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex items-end justify-between gap-5">
            <h2
              className="max-w-xl text-3xl font-normal leading-tight tracking-[-0.025em] text-balance sm:text-5xl"
              id="device-coverage-title"
            >
              More devices. Same care.
            </h2>
            <Link
              href="/services"
              className="hidden min-h-11 items-center gap-2 text-sm font-medium text-[#181d26] sm:inline-flex"
            >
              All repairs
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-[1.2fr_0.8fr] md:grid-rows-2">
            {deviceCategories.map((device) => (
              <Link
                key={device.category}
                href={`/book?category=${device.category}`}
                data-device-tile
                className={`group relative overflow-hidden rounded-xl bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2 ${device.className}`}
              >
                <Image
                  src={device.image}
                  alt={device.alt}
                  fill
                  unoptimized
                  loading={device.category === "laptop" ? "eager" : "lazy"}
                  sizes={
                    device.category === "laptop"
                      ? "(min-width: 768px) 58vw, 100vw"
                      : "(min-width: 768px) 36vw, 50vw"
                  }
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                />
                <span className="absolute inset-x-3 bottom-3 flex min-h-12 items-center justify-between gap-3 rounded-xl bg-white px-4 text-sm font-medium text-[#181d26]">
                  {device.label}
                  <ArrowRight
                    className="size-4 text-[#aa2d00] transition-transform duration-150 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section
        className="bg-[#181d26] py-12 text-white sm:py-20"
        data-motion-section="process"
        aria-labelledby="repair-process-title"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h2
              className="max-w-2xl text-3xl font-normal leading-tight tracking-[-0.025em] text-balance sm:text-5xl"
              id="repair-process-title"
            >
              From request to repair.
            </h2>
            <Link
              href="/how-it-works"
              className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl border border-white/30 px-4 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#181d26]"
            >
              How it works
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <ol className="mt-10 border-y border-white/20 md:grid md:grid-cols-3 md:divide-x md:divide-white/20">
            {repairSteps.map((step) => (
              <li
                key={step.number}
                data-process-step
                className="flex items-center gap-5 border-b border-white/20 py-6 last:border-b-0 md:border-b-0 md:px-7 md:first:pl-0 md:last:pr-0"
              >
                <span className="text-5xl font-normal leading-none text-white/25">
                  {step.number}
                </span>
                <span>
                  <span className="block text-xl font-medium">{step.title}</span>
                  <span className="mt-1 block text-sm text-white/70">
                    {step.detail}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        className="bg-white py-12 sm:py-20"
        data-motion-section="tracking"
        aria-labelledby="tracking-title"
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-16">
          <div>
            <h2
              className="max-w-lg text-3xl font-normal leading-tight tracking-[-0.025em] text-balance sm:text-5xl"
              id="tracking-title"
            >
              Know where your repair is.
            </h2>
            <Link
              href="/track"
              className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#181d26] px-5 text-base font-medium text-white transition-transform duration-150 hover:scale-[1.02] active:scale-[0.97]"
            >
              Track repair
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="rounded-xl bg-[#f5e9d4] p-5 sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-medium text-[#181d26]">
                Typical progress
              </h3>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#41454d]">
                Live updates
              </span>
            </div>
            <div className="relative mt-7">
              <div
                className="absolute bottom-4 left-[15px] top-4 w-px bg-[#aa2d00]"
                data-track-line
                aria-hidden="true"
              />
              <ol className="relative grid gap-5">
                {progressSteps.map((progress, index) => (
                  <li className="flex items-center gap-4" key={progress.label}>
                    <span
                      className={`z-10 grid size-8 shrink-0 place-items-center rounded-full border text-xs font-medium ${
                        progress.complete
                          ? "border-[#181d26] bg-[#181d26] text-white"
                          : "border-[#aa2d00] bg-[#f5e9d4] text-[#aa2d00]"
                      }`}
                    >
                      {progress.complete ? (
                        <Check className="size-4" aria-hidden="true" />
                      ) : (
                        index + 1
                      )}
                    </span>
                    <span
                      className={`text-sm font-medium ${
                        progress.complete
                          ? "text-[#181d26]"
                          : "text-[#6b554c]"
                      }`}
                    >
                      {progress.label}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
