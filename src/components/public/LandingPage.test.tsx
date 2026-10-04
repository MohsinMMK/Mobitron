import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { describe, expect, it } from "vitest";

import { LandingPage } from "./LandingPage";

describe("LandingPage", () => {
  it("routes buying, service, and business needs into distinct systems", async () => {
    render(<LandingPage />);

    expect(screen.getByTestId("landing-page")).toHaveClass("site-page");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Devices. Repairs.Business.",
    );
    expect(screen.getByTestId("primary-hero-cta")).toHaveAttribute(
      "href",
      "/contact",
    );
    const hero = within(screen.getByTestId("hero-band"));
    expect(hero.getByTitle(/interactive mobitron workbench/i)).toHaveAttribute(
      "src", "/mobitron/figures/device-workbench.html?surface=hero",
    );
    expect(hero.queryByRole("img")).not.toBeInTheDocument();
    expect(hero.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
    expect(hero.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/shop");
    expect(hero.queryByText("Choose what you need")).not.toBeInTheDocument();
    const showroom = screen.getByTitle("Interactive display of a laptop, tablet, and phone");
    expect(showroom).toHaveAttribute("src", "/mobitron/figures/device-showroom.html?theme=light");
    expect(showroom).toHaveAttribute("sandbox", "allow-scripts");
    expect(
      within(screen.getByTestId("hero-band")).queryByRole("link", {
        name: /book repair/i,
      }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Services" }));
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Services" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    expect(
      screen.getByRole("link", {
        name: /book repair: repair without the guesswork/i,
      }),
    ).toHaveAttribute("href", "/services");
    expect(screen.getByTitle(/interactive repair bench/i)).toHaveAttribute("src", "/mobitron/figures/repair-bench.html?theme=light");
    await waitFor(() => expect(showroom).not.toBeInTheDocument());
    fireEvent.click(screen.getByRole("tab", { name: "Business" }));
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Business" })).toHaveAttribute(
        "aria-selected",
        "true",
      ),
    );
    expect(
      screen
        .getAllByRole("link")
        .some((link) => link.getAttribute("href") === "/business"),
    ).toBe(true);
    expect(screen.getByTitle(/interactive equipment case/i)).toHaveAttribute("src", "/mobitron/figures/business-kit.html?theme=light");
    await waitFor(() => expect(screen.getByRole("tabpanel", { name: "Business" }).querySelectorAll("iframe")).toHaveLength(1));
  });

  it("supports keyboard tab navigation and hides inactive actions", async () => {
    render(<LandingPage />);
    const shopTab = screen.getByRole("tab", { name: "Shop" });
    act(() => shopTab.focus());
    fireEvent.keyDown(shopTab, { key: "ArrowRight" });
    await waitFor(() =>
      expect(screen.getByRole("tab", { name: "Services" })).toHaveFocus(),
    );
    await waitFor(() =>
      expect(screen.getByRole("tabpanel", { name: "Services" })).toBeVisible(),
    );
    expect(
      screen.queryByRole("link", { name: /shop devices: devices/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /book repair: repair/i }),
    ).toHaveAttribute("href", "/services");
  });

  it("keeps the public message concise and free of internal language", () => {
    render(<LandingPage />);
    const visiblePage = screen
      .getByTestId("landing-page")
      .cloneNode(true) as HTMLElement;
    visiblePage
      .querySelectorAll("[hidden], [aria-hidden='true']")
      .forEach((element) => element.remove());
    const pageText = visiblePage.textContent ?? "";

    expect(pageText).not.toMatch(
      /prototype|seo pages|supabase|operations packet/i,
    );
    expect(pageText).not.toMatch(
      /staff login|technician portal|request packet/i,
    );
    expect(pageText.length).toBeLessThan(1100);
  });

  it("keeps one route selector and follows it with clear commitments", () => {
    render(<LandingPage />);

    expect(
      screen.queryByText(/buy, repair, or equip your team/i),
    ).not.toBeInTheDocument();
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
