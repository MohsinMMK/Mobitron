"use client";

import { Clock3, ShieldCheck, Wrench } from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand/Logo";
import { CustomerRepairController } from "@/components/public/CustomerRepairController";
import type { CustomerStatusView } from "@/lib/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export function StatusTracker({
  initialStatusView,
  sourcePath = "/status",
}: {
  initialStatusView: CustomerStatusView | null;
  sourcePath?: string;
}) {
  const [statusView, setStatusView] = useState(initialStatusView);
  const [acceptingQuote, setAcceptingQuote] = useState(false);
  const [acceptanceError, setAcceptanceError] = useState<string | null>(null);

  async function acceptQuote() {
    if (!statusView) return;

    setAcceptingQuote(true);
    setAcceptanceError(null);

    const token = sourcePath.split("/").filter(Boolean).at(-1);
    if (!token) {
      setAcceptanceError("This status link is invalid.");
      setAcceptingQuote(false);
      return;
    }

    try {
      const response = await fetch(
        `/api/status/${encodeURIComponent(token)}/quote`,
        { method: "POST" },
      );

      if (!response.ok) {
        throw new Error("The quote could not be accepted.");
      }

      setStatusView((await response.json()) as CustomerStatusView);
    } catch (error) {
      setAcceptanceError(
        error instanceof Error
          ? error.message
          : "The quote could not be accepted.",
      );
    } finally {
      setAcceptingQuote(false);
    }
  }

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
        {!statusView ? (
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
                {statusView.customerName}, your request is {statusView.status}.
              </h1>
              <p className="mt-3 text-sm leading-6 text-[#333840]">
                {statusView.deviceLabel} · {statusView.issueLabel}
              </p>
              {statusView.status === "quote_sent" &&
              statusView.quotedAmount != null ? (
                <div className="mt-5 rounded-lg border border-[#dddddd] bg-white p-4">
                  <div className="text-sm text-[#333840]">Technician quote</div>
                  <div className="mt-1 text-2xl font-medium text-[#181d26]">
                    {formatCurrency(statusView.quotedAmount)}
                  </div>
                  <button
                    className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white disabled:bg-[#9297a0]"
                    type="button"
                    disabled={acceptingQuote}
                    onClick={() => void acceptQuote()}
                  >
                    {acceptingQuote ? "Accepting…" : "Approve quote"}
                  </button>
                  {acceptanceError ? (
                    <p className="mt-2 text-sm font-medium text-[#aa2d00]">
                      {acceptanceError}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {statusView.warranty ? (
                <div className="mt-5 rounded-lg bg-[#f8fafc] p-4 text-sm">
                  <div className="font-medium text-[#006400]">
                    {statusView.warranty.days}-day warranty active
                  </div>
                  <div className="mt-1 text-[#333840]">
                    Expires {formatDateTime(statusView.warranty.expiresAt)}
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
                {statusView.timeline.map((event) => (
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
