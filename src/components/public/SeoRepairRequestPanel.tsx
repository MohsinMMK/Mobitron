"use client";

import { ArrowRight, BadgeCheck, MapPin, ShieldCheck, Wrench } from "lucide-react";

import { CustomerRepairController } from "./CustomerRepairController";

export function SeoRepairRequestPanel({
  sourcePath,
  deviceLabel,
  issueLabel,
  repairMode,
  warrantyLabel,
  hint,
}: {
  sourcePath: string;
  deviceLabel: string;
  issueLabel: string;
  repairMode: string;
  warrantyLabel: string;
  hint: string;
}) {
  return (
    <CustomerRepairController
      sourcePath={sourcePath}
      bottomLabel={`${deviceLabel} ${issueLabel}`}
      bottomContext="Quote before work"
      bottomBarClassName="lg:hidden"
    >
      {({ openRepair }) => (
        <aside className="rounded-xl border border-[#dddddd] bg-white p-6">
          <div className="flex items-start gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-md bg-[#181d26] text-white">
              <Wrench className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#1b61c9]">
                Start request
              </p>
              <h2 className="mt-1 text-2xl font-normal leading-tight text-[#181d26]">
                Book {deviceLabel} {issueLabel.toLowerCase()}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-[#333840]">{hint}</p>

          <div className="mt-5 grid gap-3 text-sm">
            <SummaryRow icon={MapPin} label="City" value="Hyderabad" />
            <SummaryRow icon={BadgeCheck} label="Repair mode" value={repairMode} />
            <SummaryRow icon={ShieldCheck} label="Warranty" value={warrantyLabel} />
          </div>

          <button
            className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white"
            type="button"
            onClick={openRepair}
          >
            Start repair request
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </aside>
      )}
    </CustomerRepairController>
  );
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Wrench;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-[#f8fafc] px-3 py-2">
      <div className="flex items-center gap-2 text-[#41454d]">
        <Icon className="size-4 text-[#1b61c9]" aria-hidden="true" />
        <span>{label}</span>
      </div>
      <span className="font-medium capitalize text-[#181d26]">{value}</span>
    </div>
  );
}
