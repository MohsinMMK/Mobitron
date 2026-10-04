import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PublicHairlineFigure } from "./PublicHairlineFigure";

describe("PublicHairlineFigure activity", () => {
  let changeVisibility: (visible: boolean) => void;
  const disconnect = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    disconnect.mockClear();
    vi.stubGlobal("IntersectionObserver", class {
      constructor(callback: IntersectionObserverCallback) {
        changeVisibility = (visible) => callback(
          [{ isIntersecting: visible } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      observe() {}
      disconnect = disconnect;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("pauses throughout scrolling, resumes after settling, and keeps offscreen figures asleep", () => {
    render(<PublicHairlineFigure path="Shop" />);
    const frame = screen.getByTitle(/interactive display/i) as HTMLIFrameElement;
    const send = vi.spyOn(frame.contentWindow!, "postMessage");
    act(() => changeVisibility(true));
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: true }, "*");

    fireEvent.scroll(window);
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: false }, "*");
    act(() => vi.advanceTimersByTime(100));
    fireEvent.scroll(window);
    act(() => vi.advanceTimersByTime(159));
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: false }, "*");
    act(() => vi.advanceTimersByTime(1));
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: true }, "*");

    fireEvent.scroll(window);
    act(() => changeVisibility(false));
    act(() => vi.advanceTimersByTime(160));
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: false }, "*");
  });

  it("resends activity when the sandbox loads and removes pending work on unmount", () => {
    const { unmount } = render(<PublicHairlineFigure path="Services" presentation="hero" />);
    const frame = screen.getByTitle(/interactive repair bench/i) as HTMLIFrameElement;
    const send = vi.spyOn(frame.contentWindow!, "postMessage");
    act(() => changeVisibility(true));
    send.mockClear();
    fireEvent.load(frame);
    expect(send).toHaveBeenCalledWith({ type: "mobitron:figure-activity", active: true }, "*");

    fireEvent.scroll(window);
    unmount();
    send.mockClear();
    fireEvent.scroll(window);
    act(() => vi.advanceTimersByTime(200));
    expect(send).not.toHaveBeenCalled();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it("accepts readiness only from its own frame and pauses when the tab is hidden", () => {
    render(<PublicHairlineFigure path="Shop" />);
    const frame = screen.getByTitle(/interactive display/i) as HTMLIFrameElement;
    const send = vi.spyOn(frame.contentWindow!, "postMessage");
    act(() => changeVisibility(true));
    send.mockClear();
    fireEvent(window, new MessageEvent("message", {
      source: window,
      data: { type: "mobitron:figure-ready" },
    }));
    expect(send).not.toHaveBeenCalled();
    fireEvent(window, new MessageEvent("message", {
      source: frame.contentWindow,
      data: { type: "mobitron:figure-ready" },
    }));
    expect(send).toHaveBeenCalledOnce();

    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: false }, "*");
    hidden.mockReturnValue(false);
    fireEvent(document, new Event("visibilitychange"));
    expect(send).toHaveBeenLastCalledWith({ type: "mobitron:figure-activity", active: true }, "*");
  });
});
