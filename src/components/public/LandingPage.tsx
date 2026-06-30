"use client";

import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardList,
  FileText,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import Image from "next/image";

import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";

import { CustomerRepairController } from "./CustomerRepairController";

const serviceNotes = [
  ["Quote first", "Technician confirms cost before repair"],
  ["Doorstep or pickup", "Based on issue and device condition"],
  ["Hyderabad service", "Across Hyderabad service areas"],
  ["Warranty record", "90 days on eligible completed repairs"],
];

const intakeSteps = [
  {
    title: "Tell us the device",
    detail: "Choose the device type, brand, model, and the issue you are facing.",
  },
  {
    title: "Add helpful context",
    detail: "Photos, locality, urgency, and notes help us prepare before we call.",
  },
  {
    title: "Approve the quote",
    detail: "You receive the price and repair path before any work begins.",
  },
];

const deviceFamilies = [
  ["Mobile", "/repair-flow/category-mobile-phones.jpg"],
  ["Tablet", "/repair-flow/category-tablet-device.jpg"],
  ["Laptop", "/repair-flow/category-laptop-desk.jpg"],
  ["Watch", "/repair-flow/category-smartwatch.jpg"],
];

const primaryButton =
  "h-12 rounded-xl bg-[#181d26] px-6 text-base font-medium text-white shadow-[0_12px_28px_rgba(27,97,201,0.12)] hover:bg-[#0d1218] hover:text-white focus-visible:border-[#458fff] focus-visible:ring-[#458fff]/30";

const lightPanelButton =
  "h-12 rounded-xl border border-white/30 bg-white px-6 text-base font-medium text-[#181d26] shadow-none hover:border-white hover:!bg-[#f5e9d4] hover:!text-[#181d26] focus-visible:border-white focus-visible:ring-white/35 active:!bg-[#eadcc4]";

export function LandingPage() {
  return (
    <CustomerRepairController
      sourcePath="/"
      bottomLabel="Hyderabad smart-device repair"
      bottomContext="Quote before work"
      bottomBarClassName="lg:hidden"
    >
      {({ openRepair }) => (
        <main
          className="min-h-screen bg-white pb-28 text-[#181d26]"
          data-testid="landing-page"
        >
          <header className="sticky top-0 z-40 border-b border-[#dddddd] bg-white/95 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
              <Logo />
              <nav className="hidden items-center gap-8 text-sm font-normal text-[#41454d] md:flex">
                <button type="button" onClick={openRepair}>
                  Book repair
                </button>
                <a href="#how-it-works">Process</a>
                <a href="#devices">Devices</a>
                <a href="#start">Start</a>
              </nav>
              <Button
                className={primaryButton}
                variant={null}
                type="button"
                onClick={openRepair}
              >
                Start request
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </header>

          <section
            id="request"
            className="bg-white py-24 sm:py-28"
            data-testid="hero-band"
          >
            <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-8 lg:grid-cols-[0.88fr_1.12fr] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#dddddd] bg-white px-3 py-1.5 text-sm font-medium text-[#41454d]">
                  <MapPin className="size-4 text-[#1b61c9]" aria-hidden="true" />
                  Hyderabad doorstep repair
                </div>
                <h1 className="mt-8 max-w-4xl text-5xl font-normal leading-[1.06] tracking-normal text-[#181d26] sm:text-6xl lg:text-[4rem]">
                  Doorstep smart-device repair in Hyderabad.
                </h1>
                <p className="mt-6 max-w-2xl text-sm font-normal leading-7 text-[#333840] sm:text-base">
                  Book repairs for phones, tablets, laptops, and watches
                  without guessing the price upfront. Share the issue, add
                  photos if useful, and approve a technician quote before work
                  begins.
                </p>
                <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                  <Button
                    className={primaryButton}
                    data-testid="primary-hero-cta"
                    variant={null}
                    type="button"
                    onClick={openRepair}
                  >
                    Start repair request
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                  <a
                    href="#how-it-works"
                    className="inline-flex h-12 items-center justify-center rounded-xl border border-[#dddddd] bg-white px-6 text-base font-medium text-[#181d26]"
                  >
                    See process
                  </a>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_0.84fr]">
                <div className="rounded-xl bg-[#fcab79] p-4">
                  <div className="rounded-lg bg-white p-5">
                    <div className="flex items-center justify-between border-b border-[#dddddd] pb-4">
                      <div>
                        <p className="text-sm font-medium text-[#41454d]">
                          Repair request
                        </p>
                        <h2 className="mt-1 text-2xl font-normal text-[#181d26]">
                          Screen repair review
                        </h2>
                      </div>
                      <div className="grid size-11 place-items-center rounded-full border border-[#dddddd] bg-white">
                        <Wrench className="size-5" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="mt-5 grid gap-3">
                      {[
                        "Photos received",
                        "Doorstep visit requested",
                        "Quote shared before work",
                      ].map((item) => (
                        <div
                          className="flex items-center gap-3 rounded-lg border border-[#dddddd] px-3 py-3 text-sm text-[#333840]"
                          key={item}
                        >
                          <CheckCircle2
                            className="size-4 text-[#006400]"
                            aria-hidden="true"
                          />
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="rounded-lg bg-[#a8d8c4] p-4">
                    <div className="rounded-md bg-white p-4">
                      <p className="text-sm font-medium text-[#41454d]">
                        Covered devices
                      </p>
                      <div className="mt-4 grid grid-cols-3 gap-3">
                        {deviceFamilies.map(([label, src]) => (
                          <div
                            className="relative aspect-square overflow-hidden rounded-md border border-[#dddddd] bg-white"
                            key={label}
                          >
                            <Image
                              src={src}
                              alt=""
                              fill
                              sizes="72px"
                              className="object-cover"
                              aria-hidden="true"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#f5e9d4] p-5">
                    <p className="text-sm font-medium text-[#41454d]">
                      Before work begins
                    </p>
                    <p className="mt-3 text-3xl font-normal leading-tight">
                      You approve the quote before any part is replaced.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="border-y border-[#dddddd] bg-white">
            <div className="mx-auto grid max-w-7xl divide-y divide-[#dddddd] px-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0 sm:px-8">
              {serviceNotes.map(([title, detail]) => (
                <div className="py-8 sm:px-6" key={title}>
                  <div className="text-sm font-medium text-[#181d26]">
                    {title}
                  </div>
                  <div className="mt-2 text-sm leading-6 text-[#333840]">
                    {detail}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white py-24 sm:py-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div
                className="grid gap-10 rounded-xl bg-[#aa2d00] p-8 text-white sm:p-12 lg:grid-cols-[0.86fr_1.14fr] lg:p-14"
                data-testid="signature-coral-card"
              >
                <div>
                  <p className="text-sm font-medium text-white/80">
                    Built around quote-first repair
                  </p>
                  <h2 className="mt-4 text-4xl font-normal leading-tight sm:text-5xl">
                    Clear details up front. Fewer surprises after pickup.
                  </h2>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-white/85">
                    Mobitron collects the information a repair specialist needs
                    to understand the job: device, issue, photos, area, and
                    contact details. The quote comes before the repair, not
                    after.
                  </p>
                  <Button
                    className={`mt-8 ${lightPanelButton}`}
                    data-testid="signature-repair-cta"
                    variant={null}
                    type="button"
                    onClick={openRepair}
                  >
                    Start repair request
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <SignalCard
                    icon={ClipboardList}
                    title="Guided request"
                    detail="The form asks only for details that help identify the right repair path."
                  />
                  <SignalCard
                    icon={MessageCircle}
                    title="WhatsApp first"
                    detail="A repair specialist can follow up quickly with the details already in hand."
                  />
                  <SignalCard
                    icon={ShieldCheck}
                    title="Data-safe handling"
                    detail="Damage photos are used for repair review and kept out of public view."
                  />
                  <SignalCard
                    icon={BadgeCheck}
                    title="Warranty record"
                    detail="Eligible completed repairs can receive a clear warranty status link."
                  />
                </div>
              </div>
            </div>
          </section>

          <section
            id="how-it-works"
            className="border-y border-[#dddddd] bg-[#f8fafc] py-24 sm:py-28"
          >
            <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-8 lg:grid-cols-[0.72fr_1.28fr]">
              <div>
                <p className="text-sm font-medium text-[#1b61c9]">Process</p>
                <h2 className="mt-4 text-4xl font-normal leading-tight text-[#181d26] sm:text-5xl">
                  A repair request that feels simple.
                </h2>
                <p className="mt-5 text-sm leading-7 text-[#333840]">
                  Start with the essentials, add photos when they help, and get
                  a quote before committing to the repair.
                </p>
              </div>
              <div className="grid gap-4">
                {intakeSteps.map((step, index) => (
                  <div
                    className="grid gap-5 rounded-lg border border-[#dddddd] bg-white p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center"
                    key={step.title}
                  >
                    <div className="grid size-11 place-items-center rounded-md bg-[#181d26] text-sm font-medium text-white">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-normal text-[#181d26]">
                        {step.title}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[#333840]">
                        {step.detail}
                      </p>
                    </div>
                    <FileText
                      className="hidden size-5 text-[#1b61c9] sm:block"
                      aria-hidden="true"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="devices" className="bg-white py-24 sm:py-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div
                className="rounded-lg bg-[#f5e9d4] p-6 sm:p-8"
                data-testid="cream-callout-card"
              >
                <div className="grid gap-10 lg:grid-cols-[0.76fr_1.24fr]">
                  <div>
                    <p className="text-sm font-medium text-[#41454d]">
                      Device coverage
                    </p>
                    <h2 className="mt-4 text-4xl font-normal leading-tight text-[#181d26]">
                      Repairs for the devices you rely on every day.
                    </h2>
                    <p className="mt-5 text-sm leading-7 text-[#333840]">
                      Mobitron accepts Hyderabad repair requests across common
                      personal devices. If the exact model is not listed, submit
                      the closest match and add a note.
                    </p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      ["Phones", "Screens, batteries, charging, camera, speaker, and water-damage checks."],
                      ["Tablets", "Display, battery, charging, and diagnosis requests."],
                      ["Laptops", "Keyboard, charging, screen, battery, and performance repair requests."],
                      ["Watches", "Smartwatch diagnostics, battery, display, and pairing support."],
                    ].map(([title, detail]) => (
                      <div
                        className="rounded-lg border border-[#dddddd] bg-white px-4 py-4 text-[#181d26]"
                        key={title}
                      >
                        <div className="text-sm font-medium">{title}</div>
                        <div className="mt-2 text-sm leading-6 text-[#41454d]">
                          {detail}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="start" className="bg-white pb-24 sm:pb-28">
            <div className="mx-auto max-w-7xl px-4 sm:px-8">
              <div
                className="grid gap-8 rounded-xl bg-[#181d26] p-8 text-white sm:p-12 lg:grid-cols-[1fr_auto] lg:items-center"
                data-testid="dark-cta-band"
              >
                <div>
                  <p className="text-sm font-medium text-white/70">
                    Ready to check your device?
                  </p>
                  <h2 className="mt-4 max-w-3xl text-4xl font-normal leading-tight">
                    Start with the issue. We will help with the next step.
                  </h2>
                  <p className="mt-5 max-w-2xl text-sm leading-7 text-white/75">
                    Share what happened, where you are in Hyderabad, and how to
                    reach you. A quote is confirmed before repair work begins.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                  <Button
                    className={lightPanelButton}
                    variant={null}
                    type="button"
                    onClick={openRepair}
                  >
                    Start repair request
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </section>

          <footer className="border-t border-[#dddddd] bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 text-sm text-[#41454d] sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <div className="flex items-center gap-3">
                <Logo compact />
                <span>Mobitron smart-device repair, Hyderabad.</span>
              </div>
              <div className="flex flex-wrap gap-5 text-[#41454d]">
                <span>Quote before work</span>
                <span>Doorstep or pickup</span>
                <span>Warranty on eligible repairs</span>
              </div>
            </div>
          </footer>
        </main>
      )}
    </CustomerRepairController>
  );
}

function SignalCard({
  icon: Icon,
  title,
  detail,
}: {
  icon: typeof Sparkles;
  title: string;
  detail: string;
}) {
  return (
    <div className="rounded-lg bg-white/10 p-5">
      <Icon className="size-5 text-white" aria-hidden="true" />
      <h3 className="mt-5 text-lg font-medium text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-white/78">{detail}</p>
    </div>
  );
}
