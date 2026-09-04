"use client";

import { Check, Clipboard } from "lucide-react";
import { useEffect, useState } from "react";

export const businessBriefTemplate = [
  "Mobitron business project brief",
  "Products or systems:",
  "Quantities:",
  "Locations:",
  "Timing:",
  "Setup and support:",
].join("\n");

export function BusinessBriefAction() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  useEffect(() => {
    if (copyState !== "copied") return;

    const resetTimer = window.setTimeout(() => setCopyState("idle"), 2400);
    return () => window.clearTimeout(resetTimer);
  }, [copyState]);

  async function copyBrief() {
    if (typeof navigator.clipboard?.writeText !== "function") {
      setCopyState("error");
      return;
    }

    try {
      await navigator.clipboard.writeText(businessBriefTemplate);
      setCopyState("copied");
    } catch (error) {
      console.warn("Mobitron could not copy the project brief.", error);
      setCopyState("error");
    }
  }

  return (
    <div className="mt-8 flex flex-col items-start gap-3">
      <button
        type="button"
        className="site-light-button"
        onClick={() => void copyBrief()}
        aria-label="Copy project brief"
      >
        {copyState === "copied" ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Clipboard className="size-4" aria-hidden="true" />
        )}
        {copyState === "copied" ? "Brief copied" : "Copy project brief"}
      </button>
      <p className="min-h-6 text-sm text-white/75" aria-hidden="true">
        {copyState === "copied"
          ? "Paste it into your preferred message and fill in the details."
          : copyState === "error"
            ? "Copy is unavailable in this browser."
            : "A short checklist, ready to fill in."}
      </p>
      <span className="sr-only" role="status" aria-live="polite">
        {copyState === "copied"
          ? "Project brief copied. Paste it into your preferred message and fill in the details."
          : copyState === "error"
            ? "Copy is unavailable in this browser."
            : ""}
      </span>
    </div>
  );
}
