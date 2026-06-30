"use client";

import { useCallback, useState, type ReactNode } from "react";

import { CustomerBottomBar } from "./CustomerBottomBar";
import { RepairRequestDrawer } from "./RepairRequestDrawer";

export function CustomerRepairController({
  sourcePath = "/",
  bottomLabel = "Hyderabad repair",
  bottomContext = "Quote before work",
  bottomBarClassName,
  children,
}: {
  sourcePath?: string;
  bottomLabel?: string;
  bottomContext?: string;
  bottomBarClassName?: string;
  children: (actions: { openRepair: () => void }) => ReactNode;
}) {
  const [repairOpen, setRepairOpen] = useState(false);
  const openRepair = useCallback(() => setRepairOpen(true), []);

  return (
    <>
      {children({ openRepair })}
      <CustomerBottomBar
        label={bottomLabel}
        context={bottomContext}
        className={bottomBarClassName}
        onStartRequest={openRepair}
      />
      <RepairRequestDrawer
        sourcePath={sourcePath}
        open={repairOpen}
        onOpenChange={setRepairOpen}
      />
    </>
  );
}
