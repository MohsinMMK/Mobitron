"use client";

import { X } from "lucide-react";

import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

import { RepairWizard } from "./RepairWizard";

export function RepairRequestDrawer({
  sourcePath = "/",
  open,
  onOpenChange,
}: {
  sourcePath?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="bottom">
      <DrawerContent className="mx-auto w-full max-w-5xl overflow-hidden p-0 before:inset-0 before:rounded-t-3xl before:border-[#dddddd] before:bg-white data-[vaul-drawer-direction=bottom]:max-h-[92vh]">
        <DrawerHeader className="sr-only">
          <DrawerTitle>Start repair request</DrawerTitle>
          <DrawerDescription>
            Share device and issue details for Doha repair support. A
            repair specialist will quote before work begins.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerClose className="absolute right-4 top-14 z-20 grid size-11 place-items-center rounded-full border border-[#dddddd] bg-white text-[#181d26] shadow-sm transition hover:bg-[#f8fafc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#681d2a] sm:right-6 sm:top-5">
          <X className="size-4" aria-hidden="true" />
          <span className="sr-only">Close repair drawer</span>
        </DrawerClose>
        <div className="p-2 sm:p-4">
          <RepairWizard
            sourcePath={sourcePath}
            className="repair-wizard-in-drawer h-[calc(92vh-2rem)] min-h-0 border-0 shadow-none"
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
