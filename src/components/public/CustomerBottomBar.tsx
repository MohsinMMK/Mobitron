"use client";

import { ArrowRight, ShieldCheck, Wrench } from "lucide-react";

import { cn } from "@/lib/utils";

export function CustomerBottomBar({
  onStartRequest,
  label = "Doha repair",
  context = "Quote before work",
  className,
}: {
  onStartRequest: () => void;
  label?: string;
  context?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] sm:px-5",
        className,
      )}
      data-testid="customer-bottom-bar"
    >
      <div className="mx-auto flex min-h-16 max-w-5xl items-center justify-between gap-3 rounded-xl border border-[#dddddd] bg-white/95 px-3 py-2 shadow-[0_18px_60px_rgba(24,29,38,0.14)] backdrop-blur sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#181d26] text-white"
            data-testid="customer-bottom-icon"
          >
            <Wrench className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-[#181d26]">
              {label}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 truncate text-xs font-medium text-[#41454d]">
              <ShieldCheck className="size-3.5 shrink-0 text-[#aa2d00]" aria-hidden="true" />
              <span className="truncate">{context}</span>
            </div>
          </div>
        </div>
        <button
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#181d26] px-4 text-sm font-medium text-white transition hover:bg-[#0d1218] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681d2a] focus-visible:ring-4 focus-visible:ring-[#1b61c9]/20"
          data-testid="customer-bottom-action"
          type="button"
          onClick={onStartRequest}
        >
          <span className="hidden sm:inline">Start repair request</span>
          <span className="sm:hidden">Start request</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
