import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const runtime = readFileSync(join(process.cwd(), "design/hairline/site-runtime.js"), "utf8");
type FigureTick = (delta: number, now: number) => boolean;

function createHost(embedded = true) {
  const windowListeners = new Map<string, (event: MessageEvent<unknown>) => void>();
  const documentListeners = new Map<string, () => void>();
  const parent = { postMessage: vi.fn() };
  const hostWindow = {
    parent,
    postMessage: vi.fn(),
    addEventListener: (name: string, listener: (event: MessageEvent<unknown>) => void) => windowListeners.set(name, listener),
  };
  if (!embedded) hostWindow.parent = hostWindow;
  const clock = { wake: vi.fn(), unregister: vi.fn() };
  let scheduledTick: FigureTick = () => false;
  const context = {
    HL: {
      register: (_stage: HTMLElement, tick: FigureTick) => {
        scheduledTick = tick;
        return clock;
      },
    },
    window: hostWindow,
    document: {
      hidden: false,
      addEventListener: (name: string, listener: () => void) => documentListeners.set(name, listener),
    },
  };
  runInNewContext(runtime, context);
  return {
    context, clock, parent, documentListeners,
    tick: (delta = 0.016, now = 100) => scheduledTick(delta, now),
    activity: (active: unknown, source: unknown = parent) => windowListeners.get("message")?.(
      { source, data: { type: "mobitron:figure-activity", active } } as MessageEvent<unknown>,
    ),
  };
}

describe("Hairline public runtime", () => {
  it("keeps standalone figures active without a parent handshake", () => {
    const host = createHost(false);
    const draw = vi.fn(() => true);
    host.context.HL.register(document.createElement("div"), draw);
    expect(host.tick()).toBe(true);
    expect(draw).toHaveBeenCalledOnce();
    expect(host.context.window.postMessage).not.toHaveBeenCalled();
  });

  it("stops geometry work while paused and wakes the existing figure when it resumes", () => {
    const host = createHost();
    const draw = vi.fn(() => true);
    const registration = host.context.HL.register(document.createElement("div"), draw);
    expect(host.tick()).toBe(false);
    expect(draw).not.toHaveBeenCalled();
    host.activity(true);
    expect(host.clock.wake).toHaveBeenCalledOnce();
    expect(host.tick()).toBe(true);
    expect(draw).toHaveBeenCalledWith(0.016, 100);
    host.activity(false);
    draw.mockClear();
    expect(host.tick()).toBe(false);
    registration.wake();
    expect(draw).not.toHaveBeenCalled();
    expect(host.clock.wake).toHaveBeenCalledOnce();
    host.activity(true);
    expect(host.clock.wake).toHaveBeenCalledTimes(2);
    registration.unregister();
    host.activity(false);
    host.activity(true);
    expect(host.clock.wake).toHaveBeenCalledTimes(2);
    expect(host.clock.unregister).toHaveBeenCalledOnce();
  });

  it("accepts activity only from its parent and sleeps when the document is hidden", () => {
    const host = createHost();
    const draw = vi.fn(() => true);
    host.context.HL.register(document.createElement("div"), draw);
    host.activity(true, {});
    host.activity("true");
    expect(host.tick()).toBe(false);
    host.activity(true);
    expect(host.tick()).toBe(true);
    host.context.document.hidden = true;
    host.documentListeners.get("visibilitychange")?.();
    draw.mockClear();
    expect(host.tick()).toBe(false);
    expect(draw).not.toHaveBeenCalled();
    host.context.document.hidden = false;
    host.documentListeners.get("visibilitychange")?.();
    expect(host.tick()).toBe(true);
  });
});
