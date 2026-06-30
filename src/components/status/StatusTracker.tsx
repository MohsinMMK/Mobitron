"use client";

import { Clock3, ShieldCheck, Wrench } from "lucide-react";

import { Logo } from "@/components/brand/Logo";
import { CustomerRepairController } from "@/components/public/CustomerRepairController";
import type { CustomerStatusView } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

export function StatusTracker({
  initialStatusView,
  sourcePath = "/status",
}: {
  initialStatusView: CustomerStatusView | null;
  sourcePath?: string;
}) {
  return (
    <CustomerRepairController
      sourcePath={sourcePath}
      bottomLabel="Hyderabad repair"
      bottomContext="Start another request"
      bottomBarClassName="lg:hidden"
    >
      {({ openRepair }) => (
    <main className="min-h-screen bg-white pb-20 text-[#181d26]">
      <header className="border-b border-[#dddddd] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <button
            className="rounded-xl border border-[#dddddd] px-4 py-2 text-sm font-medium"
            type="button"
            onClick={openRepair}
          >
            New request
          </button>
        </div>
      </header>
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6">
        {!initialStatusView ? (
          <div className="rounded-xl border border-[#dddddd] bg-white p-10 text-center">
            <Clock3 className="mx-auto size-8 text-[#1b61c9]" aria-hidden="true" />
            <h1 className="mt-5 text-3xl font-normal">Status link not found</h1>
            <p className="mt-3 text-sm text-[#333840]">
              This status link is invalid or the request is no longer available.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-xl border border-[#dddddd] bg-white p-6">
              <ShieldCheck className="size-7 text-[#1b61c9]" aria-hidden="true" />
              <h1 className="mt-4 text-4xl font-normal leading-tight">
                {initialStatusView.customerName}, your request is {initialStatusView.status}.
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#333840]">
                {initialStatusView.deviceLabel} · {initialStatusView.issueLabel}
              </p>
              {initialStatusView.warranty ? (
                <div className="mt-5 rounded-lg bg-[#f8fafc] p-4 text-sm">
                  <div className="font-medium text-[#006400]">
                    {initialStatusView.warranty.days}-day warranty active
                  </div>
                  <div className="mt-1 text-[#333840]">
                    Expires {formatDateTime(initialStatusView.warranty.expiresAt)}
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-lg bg-[#f8fafc] p-4 text-sm text-[#333840]">
                  Warranty appears here after an eligible repair is completed.
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#dddddd] bg-white p-6">
              <div className="flex items-center gap-3">
                <Wrench className="size-5 text-[#1b61c9]" aria-hidden="true" />
                <h2 className="text-xl font-medium">Repair timeline</h2>
              </div>
              <div className="mt-6 grid gap-4">
                {initialStatusView.timeline.map((event) => (
                  <div className="flex gap-4" key={event.id}>
                    <div className="mt-1 size-3 rounded-full bg-[#1b61c9]" />
                    <div>
                      <div className="font-medium">{event.label}</div>
                      <div className="mt-1 text-sm leading-6 text-[#333840]">
                        {event.note}
                      </div>
                      <div className="mt-1 text-xs text-[#41454d]">
                        {formatDateTime(event.createdAt)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
      )}
    </CustomerRepairController>
  );
}
