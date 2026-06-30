import { Cpu } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-10 place-items-center rounded-lg bg-[#0f2f2a] text-white shadow-sm">
        <Cpu className="size-5" aria-hidden="true" />
      </div>
      {!compact ? (
        <div className="leading-none">
          <div className="text-lg font-semibold text-[#0f1f1c]">Mobitron</div>
          <div className="mt-1 hidden text-xs font-medium uppercase tracking-[0.14em] text-[#60736f] sm:block">
            Hyderabad repair network
          </div>
        </div>
      ) : null}
    </div>
  );
}
