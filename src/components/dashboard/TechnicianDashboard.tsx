"use client";

import {
  BadgeIndianRupee,
  CheckCircle2,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import type { RepairRequest, TechnicianProfile } from "@/lib/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import {
  getTechnicianJobView,
} from "@/lib/workflow";

export function TechnicianDashboard({
  technician,
  initialRequests,
}: {
  technician: TechnicianProfile;
  initialRequests: RepairRequest[];
}) {
  const [requests, setRequests] = useState<RepairRequest[]>(initialRequests);
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});

  const jobs = useMemo(
    () =>
      requests
        .map((request) => getTechnicianJobView(request, technician.id))
        .filter((job) => job !== null),
    [requests, technician.id],
  );

  async function patchRequest(body: Record<string, unknown>) {
    const response = await fetch("/api/technician/requests", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) return;

    setRequests((await response.json()) as RepairRequest[]);
  }

  function quote(requestId: string) {
    const amount = Number(quoteAmounts[requestId]);
    if (!amount) return;
    void patchRequest({ action: "quote", requestId, amount });
  }

  function complete(requestId: string) {
    const request = requests.find((item) => item.id === requestId);
    const finalAmount = request?.quotedAmount ?? Number(quoteAmounts[requestId]);
    if (!finalAmount) return;
    void patchRequest({ action: "complete", requestId, finalAmount });
  }

  return (
    <main className="min-h-screen bg-[#f6f8f5] text-[#10231f]">
      <header className="border-b border-[#dce6e2] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Logo />
          <Link
            href="/"
            className="rounded-lg border border-[#cfded9] px-4 py-2 text-sm font-semibold text-[#20302d] transition hover:bg-[#f4faf8]"
          >
            Public site
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#0f7d61]">
              Technician portal
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Assigned repair jobs only.
            </h1>
          </div>
        </div>

        <div className="mt-5 rounded-lg border border-[#dce6e2] bg-white p-4">
          <div className="flex flex-wrap items-center gap-3 text-sm text-[#40544f]">
            <span className="font-semibold text-[#10231f]">
              {technician.name}
            </span>
            <span>{technician.serviceAreas.join(", ")}</span>
            <span>{technician.services.join(", ")}</span>
          </div>
        </div>

        <section className="mt-6 grid gap-4">
          {jobs.length === 0 ? (
            <div className="rounded-lg border border-[#dce6e2] bg-white p-8 text-center">
              <ShieldCheck className="mx-auto size-8 text-[#0f7d61]" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold">
                No assigned jobs for this technician
              </h2>
              <p className="mt-2 text-sm text-[#60736f]">
                Admin assigns leads before customer contact details unlock.
              </p>
            </div>
          ) : (
            jobs.map((job) => (
              <article
                key={job.id}
                className="rounded-lg border border-[#dce6e2] bg-white p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <span className="rounded-lg bg-[#e8f5ef] px-2.5 py-1 text-xs font-semibold text-[#0f7d61]">
                      {job.status}
                    </span>
                    <h2 className="mt-3 text-xl font-semibold">
                      {job.customer.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#60736f]">
                      {job.deviceLabel} · {job.issueLabel}
                    </p>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-[#40544f]">
                      {job.notes || "No customer notes added."}
                    </p>
                    <div className="mt-3 text-sm text-[#60736f]">
                      {job.customer.address}
                    </div>
                    {job.photoUrls.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2 text-sm">
                        {job.photoUrls.map((photoUrl, index) => (
                          <a
                            key={photoUrl}
                            className="rounded-md border border-[#cfded9] bg-white px-3 py-2 font-semibold text-[#0f7d61]"
                            href={photoUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            View photo {index + 1}
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  <div className="grid min-w-72 gap-3">
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#0f2f2a] px-3 text-sm font-semibold text-white"
                        href={job.actions.whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle className="size-4" aria-hidden="true" />
                        WhatsApp
                      </a>
                      <a
                        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#cfded9] px-3 text-sm font-semibold text-[#20302d]"
                        href={job.actions.callUrl}
                      >
                        <PhoneCall className="size-4" aria-hidden="true" />
                        Call
                      </a>
                    </div>
                    <div className="flex gap-2">
                      <input
                        className="h-10 min-w-0 flex-1 rounded-lg border border-[#cfded9] bg-white px-3 text-sm"
                        inputMode="numeric"
                        placeholder="Quote amount"
                        value={quoteAmounts[job.id] ?? ""}
                        onChange={(event) =>
                          setQuoteAmounts((current) => ({
                            ...current,
                            [job.id]: event.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => quote(job.id)}
                        className="h-10 rounded-lg bg-[#0f2f2a] px-3 text-sm font-semibold text-white"
                      >
                        Quote
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={
                        requests.find((request) => request.id === job.id)
                          ?.quoteAccepted !== true
                      }
                      onClick={() => complete(job.id)}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#cfded9] px-3 text-sm font-semibold text-[#20302d] disabled:cursor-not-allowed disabled:bg-[#edf2f0] disabled:text-[#7a8783]"
                    >
                      <CheckCircle2 className="size-4" aria-hidden="true" />
                      {requests.find((request) => request.id === job.id)
                        ?.quoteAccepted
                        ? "Mark completed"
                        : "Awaiting approval"}
                    </button>
                  </div>
                </div>

                {requests
                  .find((request) => request.id === job.id)
                  ?.timeline.map((event) => (
                    <div
                      className="mt-3 rounded-lg bg-[#f6f8f5] px-3 py-2 text-sm text-[#40544f]"
                      key={event.id}
                    >
                      <span className="font-semibold">{event.label}</span>
                      <span className="ml-2 text-[#60736f]">
                        {formatDateTime(event.createdAt)}
                      </span>
                    </div>
                  ))}
              </article>
            ))
          )}
        </section>

        <section className="mt-8 rounded-lg border border-[#dce6e2] bg-white p-5">
          <div className="flex items-center gap-3">
            <BadgeIndianRupee className="size-5 text-[#0f7d61]" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Payment rule</h2>
          </div>
          <p className="mt-2 text-sm leading-6 text-[#60736f]">
            Customer pays the technician directly. The technician records the
            quote and completion so Mobitron can track commission and warranty.
          </p>
          <div className="mt-3 text-sm font-semibold text-[#10231f]">
            Current assigned jobs: {jobs.length} · Quoted value:{" "}
            {formatCurrency(
              requests
                .filter(
                  (request) =>
                    request.assignedTechnician?.id === technician.id,
                )
                .reduce((sum, request) => sum + (request.quotedAmount ?? 0), 0),
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
