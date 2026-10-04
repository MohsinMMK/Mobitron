import { act, render, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PublicColorCanvas } from "./PublicColorCanvas";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("finishes the opening fade at nested catalogue content rather than a later chapter", async () => {
  vi.stubGlobal("ResizeObserver", class {
    observe = vi.fn();
    disconnect = vi.fn();
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains("site-integrated-hero")) return new DOMRect(0, 0, 1280, 900);
    if (this.classList.contains("is-hero")) return new DOMRect(640, 250, 600, 450);
    if (this.classList.contains("site-subpage-hero-support")) return new DOMRect(0, 300, 500, 100);
    if (this.dataset.catalogue !== undefined) return new DOMRect(0, 1000, 1280, 500);
    if (this.dataset.later !== undefined) return new DOMRect(0, 3000, 1280, 300);
    return new DOMRect(0, 0, 1280, 4000);
  });
  const { container } = render(
    <div className="site-shell">
      <PublicColorCanvas pathname="/shop" />
      <main className="site-page">
        <section className="site-integrated-hero">
          <div className="site-subpage-hero-support">Browse shop</div>
          <div className="mobitron-hairline-media is-hero">Devices</div>
        </section>
        <div className="site-page-canvas">
          <div><section><div className="site-frame" data-catalogue>New devices</div></section></div>
          <section><div className="site-frame" data-later>Buying for work?</div></section>
        </div>
      </main>
    </div>,
  );
  await waitFor(() => expect(container.querySelector<HTMLElement>(".is-opening")?.style.height).toBe("1048px"));
});

it("keeps dark fields beyond section bounds and follows changing page geometry", async () => {
  let proofHeight = 400;
  let notifyResize = () => {};
  const disconnect = vi.fn();
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: ResizeObserverCallback) {
      notifyResize = () => callback([], this as unknown as ResizeObserver);
    }
    observe = vi.fn();
    disconnect = disconnect;
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.classList.contains("mobitron-hero")) return new DOMRect(0, 0, 1280, 720);
    if (this.classList.contains("mobitron-hero-support")) return new DOMRect(0, 500, 1280, 60);
    if (this.classList.contains("is-hero")) return new DOMRect(640, 200, 600, 500);
    if (this.classList.contains("mobitron-path-intro")) return new DOMRect(0, 850, 1280, 100);
    if (this.classList.contains("mobitron-color-transition")) return new DOMRect(0, 1200, 1280, 320);
    if (this.classList.contains("mobitron-proof")) return new DOMRect(0, 1520, 1280, proofHeight);
    if (this.classList.contains("site-footer")) return new DOMRect(0, 2300 + proofHeight, 1280, 900);
    if (this.classList.contains("site-footer-columns")) return new DOMRect(0, 2652 + proofHeight, 1280, 400);
    return new DOMRect(0, 0, 1280, 3200 + proofHeight);
  });
  const { container, unmount } = render(
    <div className="site-shell">
      <PublicColorCanvas pathname="/" />
      <div id="main-content">
        <main className="site-page">
          <section className="mobitron-hero">
            <div className="mobitron-hero-support">Opening</div>
            <div className="mobitron-hairline-media is-hero">Artwork</div>
          </section>
          <section><div className="mobitron-path-intro">Shop</div></section>
          <div className="mobitron-color-transition" />
          <section className="mobitron-proof">Commitments</section>
        </main>
      </div>
      <footer className="site-footer"><div className="site-footer-columns">Contact</div></footer>
    </div>,
  );
  await waitFor(() => expect(container.querySelectorAll(".site-color-field")).toHaveLength(3));
  expect(container.querySelector<HTMLElement>(".is-opening")?.style.maskImage).toContain("rgba(0,0,0,1) 724px");
  const field = container.querySelectorAll<HTMLElement>(".site-color-field")[1];
  const initialHeight = Number.parseFloat(field.style.height);
  const fieldTop = Number.parseFloat(field.style.top);
  expect(fieldTop).toBeLessThan(1520);
  expect(fieldTop + initialHeight).toBeGreaterThan(1520 + proofHeight);
  proofHeight = 700;
  act(() => notifyResize());
  await waitFor(() => expect(Number.parseFloat(field.style.height)).toBeGreaterThan(initialHeight));
  unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});
