import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("uses the visual system with an interactive task-first hero", () => {
    render(<LandingPage />);

    expect(screen.getByTestId("landing-page")).toHaveClass("bg-white");
    expect(screen.getByTestId("hero-band")).toHaveClass("max-w-7xl");
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass(
      "font-normal",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveClass(
      "rounded-xl",
      "bg-[#181d26]",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveAttribute(
      "href",
      "/book?category=mobile",
    );
    expect(screen.getByText("Doorstep or pickup")).toHaveClass("text-white/80");
    expect(screen.getByAltText("Laptops arranged on a repair desk")).toHaveAttribute(
      "loading",
      "lazy",
    );

    fireEvent.click(screen.getByRole("button", { name: "Screen" }));

    expect(screen.getByRole("button", { name: "Screen" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveAttribute(
      "href",
      "/book?category=mobile&issue=screen-repair",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveTextContent(
      "Repair screen",
    );
  });

  it("keeps the customer page concise and free of internal language", () => {
    render(<LandingPage />);

    const pageText = screen.getByTestId("landing-page").textContent ?? "";

    expect(pageText).not.toMatch(/prototype|seo pages|sample repair/i);
    expect(pageText).not.toMatch(/admin|supabase|operations packet/i);
    expect(pageText).not.toMatch(/technician closeout|request packet/i);
    expect(pageText).not.toMatch(/staff ready|staff login|technician portal/i);
    expect(pageText).not.toMatch(/\bv1\b|repair intake/i);
    expect(pageText).not.toMatch(/\baudio\b|earbud|headset/i);
    expect(pageText.length).toBeLessThan(700);
  });
});
