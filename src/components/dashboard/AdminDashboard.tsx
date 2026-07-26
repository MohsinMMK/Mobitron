"use client";

import {
  BadgeIndianRupee,
  BadgeInfo,
  CheckCircle2,
  ClipboardList,
  FileBadge2,
  UserRoundCheck,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Logo } from "@/components/brand/Logo";
import {
  getDeviceLabel,
  getIssueLabel,
  seededCatalog,
} from "@/lib/catalog";
import {
  getCatalogSummary,
} from "@/lib/demo-store";
import type { RepairRequest, TechnicianProfile } from "@/lib/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

type AdminTab = "leads" | "catalog" | "technicians" | "finance";

export function AdminDashboard({
  initialRequests,
  initialTechnicians,
}: {
  initialRequests: RepairRequest[];
  initialTechnicians: TechnicianProfile[];
}) {
  const [requests, setRequests] = useState<RepairRequest[]>(initialRequests);
  const [activeTab, setActiveTab] = useState<AdminTab>("leads");
  const [quoteAmounts, setQuoteAmounts] = useState<Record<string, string>>({});

  const totals = useMemo(() => {
    const completed = requests.filter((request) => request.status === "completed");
    const commission = completed.reduce(
      (sum, request) => sum + (request.mobitronCommission ?? 0),
      0,
    );

    return {
      leads: requests.length,
      assigned: requests.filter((request) => request.status === "assigned").length,
      completed: completed.length,
      commission,
    };
  }, [requests]);

  async function patchRequest(body: Record<string, unknown>) {
    const response = await fetch("/api/admin/requests", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!response.ok) return;

    setRequests((await response.json()) as RepairRequest[]);
  }

  function handleAssign(request: RepairRequest, technicianId: string) {
    if (!technicianId) return;
    void patchRequest({ action: "assign", requestId: request.id, technicianId });
  }

  function handleQuote(request: RepairRequest) {
    const amount = Number(quoteAmounts[request.id] || request.quotedAmount || 0);
    if (!amount) return;
    void patchRequest({
      action: "quote",
      requestId: request.id,
      amount,
    });
  }

  function handleComplete(request: RepairRequest) {
    const finalAmount = request.quotedAmount ?? Number(quoteAmounts[request.id]);
    if (!finalAmount) return;
    void patchRequest({
      action: "complete",
      requestId: request.id,
      finalAmount,
    });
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
              Admin operations
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Assign leads, manage catalog, track commission.
            </h1>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Total leads" value={String(totals.leads)} icon={ClipboardList} />
          <Metric label="Assigned" value={String(totals.assigned)} icon={UserRoundCheck} />
          <Metric label="Completed" value={String(totals.completed)} icon={CheckCircle2} />
          <Metric
            label="Commission"
            value={formatCurrency(totals.commission)}
            icon={BadgeIndianRupee}
          />
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto">
          {[
            ["leads", "Leads"],
            ["catalog", "Catalog"],
            ["technicians", "Technicians"],
            ["finance", "Finance"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id as AdminTab)}
              className={`h-10 rounded-lg px-4 text-sm font-semibold transition ${
                activeTab === id
                  ? "bg-[#0f2f2a] text-white"
                  : "border border-[#dce6e2] bg-white text-[#40544f] hover:bg-[#f4faf8]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === "leads" ? (
          <section className="mt-6 grid gap-4">
            {requests.map((request) => (
              <article
                key={request.id}
                className="rounded-lg border border-[#dce6e2] bg-white p-4 shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#e8f5ef] px-2.5 py-1 text-xs font-semibold text-[#0f7d61]">
                        {request.status}
                      </span>
                      <span className="text-xs text-[#667873]">
                        {formatDateTime(request.createdAt)}
                      </span>
                    </div>
                    <h2 className="mt-3 text-xl font-semibold">
                      {request.customerName}
                    </h2>
                    <p className="mt-1 text-sm text-[#60736f]">
                      {getDeviceLabel(request)} · {getIssueLabel(request.issueSlug)}
                    </p>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#40544f]">
                      {request.notes || "No extra notes added."}
                    </p>
                    <div className="mt-3 grid gap-2 text-sm text-[#40544f] sm:grid-cols-2">
                      <span>Phone: {request.phone}</span>
                      <span>Area: {request.address}</span>
                      <span>
                        Photos:{" "}
                        {request.photoUrls.length > 0
                          ? request.photoUrls.map((photoUrl, index) => (
                              <a
                                key={photoUrl}
                                className="ml-1 font-semibold text-[#0f7d61] underline"
                                href={photoUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                {index + 1}
                              </a>
                            ))
                          : "None"}
                      </span>
                      <span>Quote: {formatCurrency(request.quotedAmount)}</span>
                    </div>
                  </div>

                  <div className="grid min-w-72 gap-3 rounded-lg bg-[#f6f8f5] p-3">
                    <select
                      className="h-10 rounded-lg border border-[#cfded9] bg-white px-3 text-sm"
                      disabled={
                        !["new", "assigned", "contacted"].includes(
                          request.status,
                        )
                      }
                      value={request.assignedTechnician?.id ?? ""}
                      onChange={(event) => handleAssign(request, event.target.value)}
                    >
                      <option value="">Assign technician</option>
                      {initialTechnicians.map((technician) => (
                        <option key={technician.id} value={technician.id}>
                          {technician.name}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <input
                        className="h-10 min-w-0 flex-1 rounded-lg border border-[#cfded9] bg-white px-3 text-sm"
                        inputMode="numeric"
                        placeholder="Quote amount"
                        value={quoteAmounts[request.id] ?? ""}
                        onChange={(event) =>
                          setQuoteAmounts((current) => ({
                            ...current,
                            [request.id]: event.target.value,
                          }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => handleQuote(request)}
                        className="h-10 rounded-lg bg-[#0f2f2a] px-3 text-sm font-semibold text-white"
                      >
                        Quote
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={request.quoteAccepted !== true}
                      onClick={() => handleComplete(request)}
                      className="h-10 rounded-lg border border-[#cfded9] bg-white px-3 text-sm font-semibold text-[#20302d] transition hover:bg-[#f4faf8] disabled:cursor-not-allowed disabled:bg-[#edf2f0] disabled:text-[#7a8783]"
                    >
                      {request.quoteAccepted
                        ? "Mark paid and completed"
                        : "Awaiting customer approval"}
                    </button>
                    <a
                      href={`/status/${request.statusToken}`}
                      className="text-sm font-semibold text-[#0f7d61]"
                    >
                      Customer status link
                    </a>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#edf2f0] pt-4">
                  <h3 className="text-sm font-semibold text-[#20302d]">
                    Message log
                  </h3>
                  <div className="mt-3 grid gap-2">
                    {request.timeline.map((event) => (
                      <div
                        className="rounded-lg bg-[#f6f8f5] px-3 py-2 text-sm"
                        key={event.id}
                      >
                        <span className="font-semibold">{event.label}</span>
                        <span className="ml-2 text-[#60736f]">{event.note}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        {activeTab === "catalog" ? <CatalogPanel /> : null}
        {activeTab === "technicians" ? (
          <TechnicianPanel technicians={initialTechnicians} />
        ) : null}
        {activeTab === "finance" ? <FinancePanel requests={requests} /> : null}
      </div>
    </main>
  );
}

function Metric({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof ClipboardList;
}) {
  return (
    <div className="rounded-lg border border-[#dce6e2] bg-white p-4">
      <Icon className="size-5 text-[#0f7d61]" aria-hidden="true" />
      <div className="mt-3 text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-sm text-[#60736f]">{label}</div>
    </div>
  );
}

function CatalogPanel() {
  const summary = getCatalogSummary();

  return (
    <section className="mt-6 rounded-lg border border-[#dce6e2] bg-white p-5">
      <div className="flex items-start gap-3">
        <FileBadge2 className="size-6 text-[#0f7d61]" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-semibold">Admin-managed catalog base</h2>
          <p className="mt-1 text-sm leading-6 text-[#60736f]">
            This seed catalog drives the wizard and generated Hyderabad SEO
            pages. Supabase schema support is included for editable production
            records.
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {Object.entries(summary).map(([label, value]) => (
          <div key={label} className="rounded-lg bg-[#f6f8f5] p-4">
            <div className="text-2xl font-semibold">{value}</div>
            <div className="mt-1 text-sm capitalize text-[#60736f]">{label}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left text-sm">
          <thead className="text-xs uppercase tracking-[0.12em] text-[#60736f]">
            <tr>
              <th className="border-b border-[#dce6e2] py-3">Category</th>
              <th className="border-b border-[#dce6e2] py-3">Brand</th>
              <th className="border-b border-[#dce6e2] py-3">Model</th>
              <th className="border-b border-[#dce6e2] py-3">Tier</th>
            </tr>
          </thead>
          <tbody>
            {seededCatalog.models.map((model) => (
              <tr key={`${model.categorySlug}-${model.brandSlug}-${model.slug}`}>
                <td className="border-b border-[#eef3f1] py-3">
                  {model.categorySlug}
                </td>
                <td className="border-b border-[#eef3f1] py-3">
                  {model.brandSlug}
                </td>
                <td className="border-b border-[#eef3f1] py-3 font-medium">
                  {model.name}
                </td>
                <td className="border-b border-[#eef3f1] py-3">
                  {model.releaseTier}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TechnicianPanel({
  technicians,
}: {
  technicians: TechnicianProfile[];
}) {
  return (
    <section className="mt-6 grid gap-4 md:grid-cols-3">
      {technicians.map((technician) => (
        <article
          key={technician.id}
          className="rounded-lg border border-[#dce6e2] bg-white p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{technician.name}</h2>
            <span className="rounded-lg bg-[#e8f5ef] px-2.5 py-1 text-xs font-semibold text-[#0f7d61]">
              verified
            </span>
          </div>
          <p className="mt-2 text-sm text-[#60736f]">{technician.email}</p>
          <div className="mt-4 text-sm leading-6 text-[#40544f]">
            <div>Services: {technician.services.join(", ")}</div>
            <div>Areas: {technician.serviceAreas.join(", ")}</div>
            <div>Documents: {technician.documentUrls?.length ?? 0}</div>
          </div>
        </article>
      ))}
    </section>
  );
}

function FinancePanel({ requests }: { requests: RepairRequest[] }) {
  const completed = requests.filter((request) => request.status === "completed");

  return (
    <section className="mt-6 rounded-lg border border-[#dce6e2] bg-white p-5">
      <div className="flex items-start gap-3">
        <BadgeInfo className="size-6 text-[#0f7d61]" aria-hidden="true" />
        <div>
          <h2 className="text-xl font-semibold">Commission ledger</h2>
          <p className="mt-1 text-sm text-[#60736f]">
            Direct customer-to-technician payment is tracked with Mobitron
            commission after completion.
          </p>
        </div>
      </div>
      <div className="mt-5 grid gap-3">
        {completed.length === 0 ? (
          <div className="rounded-lg bg-[#f6f8f5] p-4 text-sm text-[#60736f]">
            No completed jobs yet.
          </div>
        ) : (
          completed.map((request) => (
            <div
              key={request.id}
              className="grid gap-2 rounded-lg bg-[#f6f8f5] p-4 text-sm md:grid-cols-4"
            >
              <span className="font-semibold">{request.customerName}</span>
              <span>{getDeviceLabel(request)}</span>
              <span>{formatCurrency(request.finalAmount)}</span>
              <span className="font-semibold text-[#0f7d61]">
                {formatCurrency(request.mobitronCommission)}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
