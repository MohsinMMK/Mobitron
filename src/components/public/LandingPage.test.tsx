import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("routes buying, service, and business needs into distinct systems", () => {
    render(<LandingPage />);

    expect(screen.getByTestId("landing-page")).toHaveClass("site-page");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Devices. Repairs.Business.",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveAttribute(
      "href",
      "#paths",
    );
    expect(
      within(screen.getByTestId("hero-band")).queryByRole("link", {
        name: /book repair/i,
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: /services: repair without the guesswork/i,
      }),
    ).toHaveAttribute("href", "/services");
    expect(
      screen
        .getAllByRole("link")
        .some((link) => link.getAttribute("href") === "/business"),
    ).toBe(true);
  });

  it("keeps the public message concise and free of internal language", () => {
    render(<LandingPage />);
    const pageText = screen.getByTestId("landing-page").textContent ?? "";

    expect(pageText).not.toMatch(/prototype|seo pages|supabase|operations packet/i);
    expect(pageText).not.toMatch(/staff login|technician portal|request packet/i);
    expect(pageText.length).toBeLessThan(1100);
  });

  it("keeps one route selector and follows it with clear commitments", () => {
    render(<LandingPage />);

    expect(
      screen.getByText(/buy, repair, or equip your team/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /clear before you commit/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/availability confirmed/i)).toBeInTheDocument();
    expect(screen.getByText(/quote before repair/i)).toBeInTheDocument();
    expect(screen.getByText(/scope before rollout/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/not sure where to start/i),
    ).not.toBeInTheDocument();
  });
});
