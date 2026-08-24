import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("routes buying, service, and business needs into distinct systems", () => {
    render(<LandingPage />);

    expect(screen.getByTestId("landing-page")).toHaveClass("site-page");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Devices.Service.Business.",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveAttribute("href", "/shop");
    screen.getAllByRole("link", { name: /book a repair/i }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/book");
    });
    expect(
      screen.getAllByRole("link").some((link) => link.getAttribute("href") === "/business"),
    ).toBe(true);
  });

  it("keeps the public message concise and free of internal language", () => {
    render(<LandingPage />);
    const pageText = screen.getByTestId("landing-page").textContent ?? "";

    expect(pageText).not.toMatch(/prototype|seo pages|supabase|operations packet/i);
    expect(pageText).not.toMatch(/staff login|technician portal|request packet/i);
    expect(pageText.length).toBeLessThan(1100);
  });
});
