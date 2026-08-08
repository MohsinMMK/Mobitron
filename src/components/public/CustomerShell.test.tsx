import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CustomerShell } from "./CustomerShell";

const navigationState = vi.hoisted(() => ({ pathname: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => navigationState.pathname,
}));

describe("CustomerShell", () => {
  beforeEach(() => {
    navigationState.pathname = "/";
  });

  it("exposes real customer destinations and marks the current page", () => {
    navigationState.pathname = "/services";

    render(
      <CustomerShell>
        <main>Repairs page</main>
      </CustomerShell>,
    );

    expect(
      screen.getByRole("link", { name: /skip to main content/i }),
    ).toHaveAttribute("href", "#main-content");
    expect(screen.getByText("Repairs page").parentElement).toHaveAttribute(
      "id",
      "main-content",
    );

    const repairLinks = screen.getAllByRole("link", { name: "Repairs" });
    expect(repairLinks).toHaveLength(2);
    repairLinks.forEach((link) => {
      expect(link).toHaveAttribute("href", "/services");
      expect(link).toHaveAttribute("aria-current", "page");
    });
    expect(screen.getByRole("link", { name: "How it works" })).toHaveAttribute(
      "href",
      "/how-it-works",
    );
    screen.getAllByRole("link", { name: "Track" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/track");
    });
  });

  it("uses a focused booking header without the mobile tab bar", () => {
    navigationState.pathname = "/book";

    render(
      <CustomerShell>
        <main>Booking flow</main>
      </CustomerShell>,
    );

    expect(
      screen.getByRole("link", { name: /close booking/i }),
    ).toHaveAttribute("href", "/");
    expect(
      screen.queryByRole("navigation", { name: /mobile customer/i }),
    ).not.toBeInTheDocument();
  });
});
