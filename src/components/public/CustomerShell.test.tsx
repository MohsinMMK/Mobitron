import {
  act,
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
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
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
    },
  );

  it("limits the header to four sections and a shared contact label/arrow destination", () => {
    navigationState.pathname = "/contact";
    render(
      <CustomerShell>
        <main>Contact page</main>
      </CustomerShell>,
    );
    const header = screen.getByRole("banner");
    const primaryNavigation = within(header).getByRole("navigation", {
      name: "Primary navigation",
    });
    expect(
      within(primaryNavigation)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["Shop", "Services", "Business", "About"]);
    const contact = within(header).getByRole("link", {
      name: "Contact",
    });
    expect(contact).toHaveAttribute("href", "/contact");
    expect(contact).toHaveAttribute("aria-current", "page");
    expect(contact.querySelector(".site-header-contact-arrow")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(within(header).queryByText("Explore")).not.toBeInTheDocument();
    expect(
      within(header).queryByRole("link", { name: "Blog" }),
    ).not.toBeInTheDocument();
    expect(
      within(header).queryByRole("link", { name: "Track" }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ["/shop", "Shop", "page"],
    ["/services/phone", "Services", "page"],
    ["/track", "Services", "location"],
    ["/status/example", "Services", "location"],
    ["/doha/iphone-repair", "Services", "location"],
    ["/business", "Business", "page"],
    ["/company", "About", "location"],
    ["/contact", "Contact", "page"],
  ])("marks the owning header section on %s", (pathname, label, current) => {
    navigationState.pathname = pathname;
    render(<CustomerShell><main>Public page</main></CustomerShell>);
    const header = screen.getByRole("banner");
    const selectedLink = within(header).getByRole("link", { name: label });
    expect(selectedLink).toHaveAttribute("aria-current", current);
    expect(selectedLink.querySelector(".site-nav-current-dot")).toHaveAttribute("aria-hidden", "true");
    expect(header.querySelectorAll(".site-nav-current-dot")).toHaveLength(5);
    expect(header.querySelectorAll("a[aria-current] .site-nav-current-dot")).toHaveLength(1);
  });

  it("opens the complete menu, supports Escape, and restores trigger focus", async () => {
    render(
      <CustomerShell>
        <main>Home page</main>
      </CustomerShell>,
    );
    const trigger = screen.getByRole("button", {
      name: "Open navigation menu",
    });
    act(() => trigger.focus());
    fireEvent.click(trigger);
    const menu = await screen.findByRole("dialog", { name: "Navigation menu" });
    const menuNavigation = within(menu).getByRole("navigation", {
      name: "Menu navigation",
    });
    expect(
      within(menuNavigation)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/shop", "/services", "/business", "/about", "/contact"]);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(menu, { key: "Escape" });
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("closes the menu when its Contact destination is selected", async () => {
    render(
      <CustomerShell>
        <main>Home page</main>
      </CustomerShell>,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Open navigation menu" }),
    );
    const menu = await screen.findByRole("dialog", { name: "Navigation menu" });
    const contact = within(menu).getByRole("link", { name: "Contact" });
    expect(contact).toHaveAttribute("href", "/contact");
    fireEvent.click(contact);
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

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
    expect(serviceLinks).toHaveLength(1);
    serviceLinks.forEach((link) => {
      expect(link).toHaveAttribute("href", "/services");
    });
    expect(
      serviceLinks.filter(
        (link) => link.getAttribute("aria-current") === "page",
      ),
    ).toHaveLength(1);
    expect(
      within(screen.getByRole("navigation", { name: "Footer navigation" }))
        .getByRole("link", { name: "Repair services" }),
    ).toHaveAttribute("href", "/services");
    screen.getAllByRole("link", { name: "Shop" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/shop");
    });
    screen.getAllByRole("link", { name: "Business" }).forEach((link) => {
      expect(link).toHaveAttribute("href", "/business");
    });
    const dock = screen.getByRole("navigation", { name: /mobile customer/i });
    expect(within(dock).getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Home", "Shop", "Repair", "Business",
    ]);
    expect(within(dock).queryByRole("link", { name: "Track" })).not.toBeInTheDocument();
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

  it("caches header snapshots and bounds surface hit testing during a scroll burst", () => {
    vi.useFakeTimers();
    const hitTest = vi.fn(() => []);
    Object.defineProperty(document, "elementsFromPoint", { configurable: true, value: hitTest });
    const { container, unmount } = render(<CustomerShell><main>Public page</main></CustomerShell>);
    try {
      // Finish the initial route sample before measuring the scroll burst.
      act(() => vi.advanceTimersToNextFrame());
      const initialReads = hitTest.mock.calls.length;
      Object.defineProperty(window, "scrollY", { configurable: true, value: 200 });
      act(() => {
        for (let index = 0; index < 20; index++) fireEvent.scroll(window);
        vi.advanceTimersToNextFrame();
      });
      expect(container.querySelector("header")).toHaveClass("is-scrolled");
      // CPU contention cannot accidentally advance the real settle window.
      expect(hitTest.mock.calls.length - initialReads).toBeLessThanOrEqual(1);
      const burstReads = hitTest.mock.calls.length;
      act(() => vi.advanceTimersByTime(120));
      expect(hitTest).toHaveBeenCalledTimes(burstReads + 1);
    } finally {
      unmount();
      delete (document as Partial<Document>).elementsFromPoint;
      vi.useRealTimers();
    }
  });

  it("resamples the header foreground after client navigation without a scroll event", async () => {
    const hitTest = vi.fn(() => [document.querySelector("main")!]);
    Object.defineProperty(document, "elementsFromPoint", { configurable: true, value: hitTest });
    const { container, rerender, unmount } = render(<CustomerShell><main style={{ color: "rgb(24, 24, 24)" }}>Reading page</main></CustomerShell>);
    await waitFor(() => expect(container.querySelector("header")).toHaveClass("is-light-surface"));
    navigationState.pathname = "/business";
    rerender(<CustomerShell><main style={{ color: "rgb(240, 240, 240)" }}>Business</main></CustomerShell>);
    await waitFor(() => expect(container.querySelector("header")).not.toHaveClass("is-light-surface"));
    unmount();
    delete (document as Partial<Document>).elementsFromPoint;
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

  it("uses the shared navigation on booking without the mobile tab bar", () => {
    navigationState.pathname = "/book";

    render(
      <CustomerShell>
        <main>Booking flow</main>
      </CustomerShell>,
    );

    const header = screen.getByRole("banner");
    const navigation = within(header).getByRole("navigation", { name: "Primary navigation" });
    expect(within(navigation).getByRole("link", { name: "Services" })).toHaveAttribute("aria-current", "location");
    expect(within(header).getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
    expect(within(header).getByRole("button", { name: "Open navigation menu" })).toBeInTheDocument();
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

  it("hides on downward scroll, ignores jitter, and reveals on upward scroll or at the top", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
    render(<CustomerShell><main>Public page</main></CustomerShell>);
    const dock = screen.getByRole("navigation", { name: /mobile customer/i });
    async function scrollToPosition(position: number) {
      Object.defineProperty(window, "scrollY", { configurable: true, value: position });
      await act(async () => {
        fireEvent.scroll(window);
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      });
    }
    await scrollToPosition(180);
    expect(dock).toHaveAttribute("data-hidden", "true");
    expect(dock).toHaveAttribute("inert");
    expect(dock).toHaveAttribute("aria-hidden", "true");
    await scrollToPosition(176);
    expect(dock).toHaveAttribute("data-hidden", "true");
    await scrollToPosition(160);
    expect(dock).toHaveAttribute("data-hidden", "false");
    expect(dock).not.toHaveAttribute("inert");
    expect(dock).not.toHaveAttribute("aria-hidden");
    await scrollToPosition(240);
    expect(dock).toHaveAttribute("data-hidden", "true");
    await scrollToPosition(0);
    expect(dock).toHaveAttribute("data-hidden", "false");
  });

  it("reveals the dock for keyboard access and resets visibility on route changes", async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: 390 });
    Object.defineProperty(document.documentElement, "scrollHeight", { configurable: true, value: 5000 });
    const { rerender } = render(<CustomerShell><main>Public page</main></CustomerShell>);
    const dock = screen.getByRole("navigation", { name: /mobile customer/i });
    Object.defineProperty(window, "scrollY", { configurable: true, value: 180 });
    fireEvent.scroll(window);
    await waitFor(() => expect(dock).toHaveAttribute("data-hidden", "true"));
    fireEvent.keyDown(window, { key: "Tab" });
    expect(dock).toHaveAttribute("data-hidden", "false");
    Object.defineProperty(window, "scrollY", { configurable: true, value: 320 });
    fireEvent.scroll(window);
    await waitFor(() => expect(dock).toHaveAttribute("data-hidden", "true"));
    navigationState.pathname = "/shop";
    rerender(<CustomerShell><main>Shop page</main></CustomerShell>);
    expect(dock).toHaveAttribute("data-hidden", "false");
  });

  it("respects reduced motion when the active mobile tab returns to content", () => {
    navigationState.pathname = "/services";
    const scrollIntoView = vi.fn();
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi
        .fn()
        .mockReturnValue({
          matches: true,
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
        }),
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
