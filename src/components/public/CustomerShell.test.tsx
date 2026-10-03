import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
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
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 0,
    });
  });

  it.each(["/about", "/blog", "/faq", "/support", "/resources"])(
    "keeps %s free of the decorative animation loop",
    (pathname) => {
      navigationState.pathname = pathname;
      render(
        <CustomerShell>
          <main>Reading page</main>
        </CustomerShell>,
      );
      expect(
        screen.queryByTestId("signal-particle-field"),
      ).not.toBeInTheDocument();
      const sectionLinks = within(
        screen.getByRole("navigation", { name: "Website sections" }),
      ).getAllByRole("link", { hidden: true });
      expect(sectionLinks.map((link) => link.getAttribute("href"))).toEqual([
        "/about",
        "/blog",
        "/faq",
        "/resources",
        "/support",
        "/contact",
      ]);
    },
  );

  it("keeps the home header over the hero and frosts navigation after scrolling", async () => {
    const { container } = render(
      <CustomerShell>
        <main>Home page</main>
      </CustomerShell>,
    );

    const header = container.querySelector("header");
    expect(screen.getByTestId("signal-particle-field")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(header).toHaveClass("is-hero-overlay");
    expect(header).not.toHaveClass("is-scrolled");
    expect(
      screen.queryByRole("button", { name: /switch to .* theme/i }),
    ).not.toBeInTheDocument();

    Object.defineProperty(window, "scrollY", {
      configurable: true,
      value: 80,
    });
    fireEvent.scroll(window);

    await waitFor(() => expect(header).toHaveClass("is-scrolled"));
  });

  it("exposes real customer destinations and marks the current page", () => {
    navigationState.pathname = "/services";

    const { container } = render(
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
    expect(container.querySelector("header")).toHaveClass(
      "is-hero-overlay",
      "is-dark-hero",
    );

    const serviceLinks = screen.getAllByRole("link", { name: "Services" });
    expect(serviceLinks).toHaveLength(2);
    serviceLinks.forEach((link) => {
      expect(link).toHaveAttribute("href", "/services");
    });
    expect(
      serviceLinks.filter(
        (link) => link.getAttribute("aria-current") === "page",
      ),
    ).toHaveLength(1);
    screen.getAllByRole("link", { name: "Shop" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/shop");
    });
    screen.getAllByRole("link", { name: "Business" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/business");
    });
    screen.getAllByRole("link", { name: "Track" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/track");
    });
    expect(
      screen.getByRole("navigation", { name: /mobile customer/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Repair" })).toHaveAttribute(
      "href",
      "/services",
    );
    expect(
      screen.getByRole("link", { name: /choose your path/i }),
    ).toHaveAttribute("href", "/#paths");
    expect(screen.getByRole("link", { name: /back to top/i })).toHaveAttribute(
      "href",
      "#main-content",
    );
  });

  it("moves one shared highlight between desktop navigation items", () => {
    render(
      <CustomerShell>
        <main>Home page</main>
      </CustomerShell>,
    );

    const desktopNavigation = screen.getByRole("navigation", {
      name: "Primary navigation",
    });
    const shopLink = within(desktopNavigation).getByRole("link", {
      name: "Shop",
    });
    const servicesLink = within(desktopNavigation).getByRole("link", {
      name: "Services",
    });

    Object.defineProperties(shopLink, {
      offsetLeft: { configurable: true, value: 6 },
      offsetWidth: { configurable: true, value: 52 },
    });
    Object.defineProperties(servicesLink, {
      offsetLeft: { configurable: true, value: 60 },
      offsetWidth: { configurable: true, value: 76 },
    });

    fireEvent.pointerEnter(shopLink);
    expect(desktopNavigation).toHaveAttribute("data-highlight-visible", "true");
    expect(
      desktopNavigation.style.getPropertyValue("--site-nav-highlight-offset"),
    ).toBe("6px");
    expect(
      desktopNavigation.style.getPropertyValue("--site-nav-highlight-width"),
    ).toBe("52px");

    fireEvent.pointerEnter(servicesLink);
    expect(
      desktopNavigation.style.getPropertyValue("--site-nav-highlight-offset"),
    ).toBe("60px");
    expect(
      desktopNavigation.style.getPropertyValue("--site-nav-highlight-width"),
    ).toBe("76px");

    fireEvent.pointerLeave(desktopNavigation);
    expect(desktopNavigation).toHaveAttribute(
      "data-highlight-visible",
      "false",
    );
  });

  it("uses a focused booking header without the mobile tab bar", () => {
    navigationState.pathname = "/book";

    render(
      <CustomerShell>
        <main>Booking flow</main>
      </CustomerShell>,
    );

    expect(screen.getByRole("link", { name: "Close" })).toHaveAttribute(
      "href",
      "/services",
    );
    expect(
      screen.queryByRole("navigation", { name: /mobile customer/i }),
    ).not.toBeInTheDocument();
  });

  it("keeps related repair guidance inside the Services navigation state", () => {
    navigationState.pathname = "/how-it-works";

    render(
      <CustomerShell>
        <main>Repair guidance</main>
      </CustomerShell>,
    );

    expect(
      within(
        screen.getByRole("navigation", { name: "Primary navigation" }),
      ).getByRole("link", { name: "Services" }),
    ).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "Repair" })).toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  it("respects reduced motion when the active mobile tab returns to content", () => {
    navigationState.pathname = "/services";
    const scrollIntoView = vi.fn();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn().mockReturnValue({ matches: true }),
    });
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });

    render(
      <CustomerShell>
        <main>Repair services</main>
      </CustomerShell>,
    );
    fireEvent.click(screen.getByRole("link", { name: "Repair" }));

    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: "auto",
      block: "start",
    });
    expect(document.getElementById("main-content")).toHaveFocus();
  });
});
