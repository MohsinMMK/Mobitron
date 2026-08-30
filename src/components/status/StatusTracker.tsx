"use client";

import { Clock3, RefreshCw, ShieldCheck, Wrench } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { Logo } from "@/components/brand/Logo";
import { CustomerRepairController } from "@/components/public/CustomerRepairController";
import type { CustomerStatusView, LeadStatus } from "@/lib/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

const statusLabels: Record<LeadStatus, string> = {
  new: "received",
  assigned: "assigned",
  contacted: "under review",
  quote_sent: "ready for quote approval",
  quote_accepted: "approved",
  in_progress: "in progress",
  completed: "completed",
  cancelled: "cancelled",
};

export function StatusTracker({
  initialStatusView,
  sourcePath = "/status",
}: {
  initialStatusView: CustomerStatusView | null;
  sourcePath?: string;
}) {
  const router = useRouter();
  const [localStatusOverride, setLocalStatusOverride] = useState<{
    source: CustomerStatusView | null;
    value: CustomerStatusView;
  } | null>(null);
  const [acceptingQuote, setAcceptingQuote] = useState(false);
  const [confirmingQuote, setConfirmingQuote] = useState(false);
  const [acceptanceError, setAcceptanceError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();
  const approveQuoteButtonRef = useRef<HTMLButtonElement>(null);
  const confirmQuoteButtonRef = useRef<HTMLButtonElement>(null);
  const actionMessageRef = useRef<HTMLParagraphElement>(null);
  const refreshAnnouncementRef = useRef<HTMLSpanElement>(null);
  const refreshRequestedRef = useRef(false);
  const confirmationId = useId();
  const statusView =
    localStatusOverride?.source === initialStatusView
      ? localStatusOverride.value
      : initialStatusView;

  useEffect(() => {
    if (
      refreshRequestedRef.current &&
      initialStatusView &&
      refreshAnnouncementRef.current
    ) {
      refreshRequestedRef.current = false;
      refreshAnnouncementRef.current.textContent =
        `Status refreshed: ${statusLabels[initialStatusView.status]}.`;
    }
  }, [initialStatusView]);

  useEffect(() => {
    if (confirmingQuote) confirmQuoteButtonRef.current?.focus();
  }, [confirmingQuote]);

  useEffect(() => {
    if (actionMessage?.startsWith("Quote approved")) {
      actionMessageRef.current?.focus();
    }
  }, [actionMessage]);

  function refreshStatus() {
    if (acceptingQuote || confirmingQuote) return;
    refreshRequestedRef.current = true;
    if (refreshAnnouncementRef.current) {
      refreshAnnouncementRef.current.textContent = "";
    }
    setActionMessage(null);
    startRefresh(() => router.refresh());
  }

  function cancelQuoteConfirmation() {
    setConfirmingQuote(false);
    window.requestAnimationFrame(() => approveQuoteButtonRef.current?.focus());
  }

  async function acceptQuote() {
    if (!statusView) return;

    setAcceptingQuote(true);
    setAcceptanceError(null);
    setActionMessage(null);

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

      setLocalStatusOverride({
        source: initialStatusView,
        value: (await response.json()) as CustomerStatusView,
      });
      setConfirmingQuote(false);
      setActionMessage("Quote approved. Your repair timeline is updated.");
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
      bottomLabel="Doha repair"
      bottomContext="Start another request"
      bottomBarClassName="lg:hidden"
    >
      {({ openRepair }) => (
    <main className="status-customer-surface min-h-screen bg-white pb-20 text-[#181d26]">
      <span
        ref={refreshAnnouncementRef}
        className="sr-only"
        role="status"
        aria-label="Repair status refresh"
        aria-live="polite"
      />
      <header className="border-b border-[#dddddd] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <button
            className="inline-flex min-h-11 items-center rounded-xl border border-[#dddddd] px-4 py-2 text-sm font-medium transition-colors hover:bg-[#f8fafc] focus-visible:ring-4 focus-visible:ring-[#1b61c9]/20"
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
              <div className="flex items-center justify-between gap-4">
                <ShieldCheck className="size-7 text-[#1b61c9]" aria-hidden="true" />
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#dddddd] px-3 text-sm font-medium transition-colors hover:bg-[#f8fafc] focus-visible:ring-4 focus-visible:ring-[#1b61c9]/20 disabled:cursor-wait disabled:opacity-60"
                  onClick={refreshStatus}
                  disabled={refreshing || acceptingQuote || confirmingQuote}
                  aria-busy={refreshing}
                >
                  <RefreshCw
                    className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  {refreshing ? "Refreshing…" : "Refresh"}
                </button>
              </div>
              <h1 className="mt-4 text-4xl font-normal leading-tight">
                {statusView.customerName}, your request is {statusLabels[statusView.status]}.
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
                  {!confirmingQuote ? (
                    <button
                      ref={approveQuoteButtonRef}
                      className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white transition-transform active:scale-[0.985]"
                      type="button"
                      onClick={() => setConfirmingQuote(true)}
                      disabled={refreshing}
                      aria-expanded={false}
                      aria-controls={confirmationId}
                    >
                      Approve quote
                    </button>
                  ) : (
                    <div
                      id={confirmationId}
                      className="status-quote-confirmation mt-4 rounded-lg bg-[#f8fafc] p-3"
                      role="group"
                      aria-label="Confirm quote approval"
                    >
                      <p className="text-sm leading-6 text-[#333840]">
                        Confirm this quote so repair work can begin.
                      </p>
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          className="min-h-11 rounded-xl border border-[#dddddd] px-3 text-sm font-medium"
                          onClick={cancelQuoteConfirmation}
                          disabled={acceptingQuote || refreshing}
                        >
                          Cancel
                        </button>
                        <button
                          ref={confirmQuoteButtonRef}
                          type="button"
                          className="min-h-11 rounded-xl bg-[#181d26] px-3 text-sm font-medium text-white disabled:bg-[#9297a0]"
                          onClick={() => void acceptQuote()}
                          disabled={acceptingQuote || refreshing}
                          aria-busy={acceptingQuote}
                        >
                          {acceptingQuote ? "Approving…" : "Confirm quote"}
                        </button>
                      </div>
                    </div>
                  )}
                  {acceptanceError ? (
                    <p className="mt-2 text-sm font-medium text-[#aa2d00]" role="alert">
                      {acceptanceError}
                    </p>
                  ) : null}
                </div>
              ) : null}
              {actionMessage ? (
                <p
                  ref={actionMessageRef}
                  className="mt-4 rounded-lg bg-[#e5f2ea] p-3 text-sm font-medium text-[#1c6b4f]"
                  role="status"
                  aria-label="Quote approval update"
                  aria-live="polite"
                  tabIndex={-1}
                >
                  {actionMessage}
                </p>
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
              <ol className="mt-6 grid gap-4">
                {statusView.timeline.map((event) => (
                  <li className="flex gap-4" key={event.id}>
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
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </section>
    </main>
      )}
    </CustomerRepairController>
  );
}
