import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SignalParticleField } from "./SignalParticleField";

const navigationState = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => navigationState.pathname }));

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  navigationState.pathname = "/";
});

it("suspends canvas drawing and geometry reads during scrolling, then resumes once settled", () => {
  vi.useFakeTimers();
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Chrome");
  vi.stubGlobal("matchMedia", vi.fn(() => ({
    matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })));
  const frame = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
  const cancel = vi.spyOn(window, "cancelAnimationFrame");
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(), setTransform: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(window, "getComputedStyle").mockReturnValue({
    backgroundColor: "rgb(11, 12, 13)",
  } as CSSStyleDeclaration);
  const geometry = vi.spyOn(Element.prototype, "getBoundingClientRect")
    .mockReturnValue(new DOMRect(0, 0, 390, 844));
  const content = <>
    <section data-signal-surface>Hero</section>
    <SignalParticleField />
  </>;
  const { container, rerender, unmount } = render(content);
  const canvas = container.querySelector("canvas")!;
  const initialReads = geometry.mock.calls.length;
  expect(frame).toHaveBeenCalled();
  for (let index = 0; index < 10; index++) fireEvent.scroll(window);
  expect(canvas.style.visibility).toBe("hidden");
  expect(cancel).toHaveBeenCalled();
  expect(geometry).toHaveBeenCalledTimes(initialReads);
  act(() => vi.advanceTimersByTime(159));
  expect(geometry).toHaveBeenCalledTimes(initialReads);
  act(() => vi.advanceTimersByTime(1));
  expect(canvas.style.visibility).toBe("");
  expect(geometry).toHaveBeenCalledTimes(initialReads + 1);
  fireEvent.scroll(window);
  navigationState.pathname = "/business";
  rerender(<>
    <section data-signal-surface>Business</section>
    <SignalParticleField />
  </>);
  expect(container.querySelector("canvas")).toBe(canvas);
  expect(canvas.style.visibility).toBe("");
  const readsAfterNavigation = geometry.mock.calls.length;
  unmount();
  act(() => vi.advanceTimersByTime(200));
  expect(geometry).toHaveBeenCalledTimes(readsAfterNavigation);
});
