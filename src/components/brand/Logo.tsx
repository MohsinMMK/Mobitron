import { Cpu } from "lucide-react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid size-9 place-items-center rounded-[10px] bg-[#181d26] text-white">
        <Cpu className="size-[18px]" aria-hidden="true" />
      </div>
      {!compact ? (
        <div className="leading-none">
          <div className="text-[17px] font-semibold tracking-[-0.02em] text-[#181d26]">
            Mobitron
          </div>
          <div className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.13em] text-[#646a73] sm:block">
            Doorstep repair
          </div>
        </div>
      ) : null}
    </div>
  );
}
