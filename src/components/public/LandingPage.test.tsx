import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it, vi } from "vitest";

import { LandingPage } from "./LandingPage";

vi.mock("./RepairRequestDrawer", () => ({
  RepairRequestDrawer: ({ open }: { open: boolean }) =>
    open ? <div role="dialog">Repair drawer open</div> : null,
}));

describe("LandingPage", () => {
  it("uses the DESIGN.md editorial rhythm while preserving the repair CTA", () => {
    render(<LandingPage />);

    expect(screen.getByTestId("landing-page")).toHaveClass("bg-white");
    expect(screen.getByTestId("hero-band")).toHaveClass("bg-white", "py-24");
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass(
      "font-normal",
      "text-[#181d26]",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveClass(
      "rounded-xl",
      "bg-[#181d26]",
    );
    expect(screen.getByTestId("signature-coral-card")).toHaveClass(
      "bg-[#aa2d00]",
      "rounded-xl",
    );
    expect(screen.getByTestId("cream-callout-card")).toHaveClass(
      "bg-[#f5e9d4]",
      "rounded-lg",
    );
    expect(screen.getByTestId("dark-cta-band")).toHaveClass(
      "bg-[#181d26]",
      "rounded-xl",
    );
    expect(screen.getByTestId("signature-repair-cta")).toHaveClass(
      "bg-white",
      "hover:!bg-[#f5e9d4]",
      "hover:!text-[#181d26]",
    );
    expect(screen.getByTestId("signature-repair-cta")).not.toHaveClass(
      "hover:bg-primary/80",
    );

    fireEvent.click(screen.getByTestId("primary-hero-cta"));
    expect(screen.getByRole("dialog")).toHaveTextContent("Repair drawer open");
  });

  it("does not expose prototype, SEO, or internal operations language on the customer landing page", () => {
    render(<LandingPage />);

    const pageText = screen.getByTestId("landing-page").textContent ?? "";

    expect(pageText).not.toMatch(/prototype|seo pages|sample repair/i);
    expect(pageText).not.toMatch(/admin|supabase|operations packet/i);
    expect(pageText).not.toMatch(/technician closeout|request packet/i);
    expect(pageText).not.toMatch(/staff ready|staff login|technician portal/i);
    expect(pageText).not.toMatch(/\bv1\b|repair intake/i);
    expect(pageText).not.toMatch(/\baudio\b|earbud|headset/i);
  });
});
