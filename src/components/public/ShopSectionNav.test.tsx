import { act, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ShopSectionNav } from "./ShopSectionNav";

const sections = [
  { id: "new", label: "New" },
  { id: "pre-owned", label: "Certified pre-owned" },
  { id: "accessories", label: "Accessories" },
] as const;

describe("ShopSectionNav", () => {
  let observerCallback: IntersectionObserverCallback;
  const disconnect = vi.fn();
  const observeMock = vi.fn();

  beforeEach(() => {
    document.body.innerHTML = sections
      .map((section) => `<section id="${section.id}"></section>`)
      .join("");
    disconnect.mockReset();
    observeMock.mockReset();
    vi.stubGlobal(
      "IntersectionObserver",
      class IntersectionObserverMock {
        constructor(callback: IntersectionObserverCallback) {
          observerCallback = callback;
        }

        disconnect = disconnect;
        observe = observeMock;
        takeRecords = vi.fn(() => []);
        unobserve = vi.fn();
        root = null;
        rootMargin = "0px";
        thresholds = [0];
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  it("links to every catalogue section and follows the visible section", () => {
    const { unmount } = render(<ShopSectionNav sections={sections} />);

    expect(screen.getByRole("link", { name: "New" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(
      screen.getByRole("link", { name: "Certified pre-owned" }),
    ).toHaveAttribute("href", "#pre-owned");
    sections.forEach((section) => {
      expect(observeMock).toHaveBeenCalledWith(
        document.getElementById(section.id),
      );
    });

    const accessoriesLink = screen.getByRole("link", { name: "Accessories" });
    const navigationInner = accessoriesLink.parentElement as HTMLDivElement;
    const scrollTo = vi.fn();
    Object.defineProperty(navigationInner, "clientWidth", {
      configurable: true,
      value: 240,
    });
    Object.defineProperty(accessoriesLink, "clientWidth", {
      configurable: true,
      value: 100,
    });
    Object.defineProperty(accessoriesLink, "offsetLeft", {
      configurable: true,
      value: 300,
    });
    navigationInner.scrollTo = scrollTo;

    act(() => {
      observerCallback(
        [
          {
            isIntersecting: true,
            intersectionRatio: 0.6,
            target: document.getElementById("accessories")!,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });

    expect(accessoriesLink).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(scrollTo).toHaveBeenCalledWith({ behavior: "smooth", left: 230 });

    act(() => {
      observerCallback(
        [
          {
            isIntersecting: true,
            intersectionRatio: 0.2,
            target: document.getElementById("pre-owned")!,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
    expect(accessoriesLink).toHaveAttribute("aria-current", "location");

    act(() => {
      observerCallback(
        [
          {
            isIntersecting: false,
            intersectionRatio: 0,
            target: document.getElementById("accessories")!,
          } as unknown as IntersectionObserverEntry,
          {
            isIntersecting: true,
            intersectionRatio: 0.5,
            target: document.getElementById("pre-owned")!,
          } as unknown as IntersectionObserverEntry,
        ],
        {} as IntersectionObserver,
      );
    });
    expect(
      screen.getByRole("link", { name: "Certified pre-owned" }),
    ).toHaveAttribute("aria-current", "location");
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });
});
