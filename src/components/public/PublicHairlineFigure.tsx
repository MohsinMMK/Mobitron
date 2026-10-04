"use client";

import { useEffect, useRef } from "react";

const illustrations = {
  Mobitron: {
    name: "connected-workbench",
    heroName: "device-workbench",
    description: "Interactive Mobitron workbench with devices, repair tools, and a business kit",
    hint: "Explore the workbench",
  },
  Shop: {
    name: "device-showroom",
    heroName: "device-workbench",
    description: "Interactive display of a laptop, tablet, and phone",
    hint: "Lift a device",
  },
  Services: {
    name: "repair-bench",
    heroName: "repair-workstation",
    description: "Interactive repair bench with a phone and precision tool drawer",
    hint: "Reveal the tools",
  },
  Business: {
    name: "business-kit",
    heroName: "business-dispatch",
    description: "Interactive equipment case with a tablet, phone, and router",
    hint: "Explore the kit",
  },
  About: {
    name: "connected-workbench",
    heroName: "device-workbench",
    description: "Interactive Mobitron workbench with devices, repair tools, and a business kit",
    hint: "Explore the workbench",
  },
  Contact: {
    name: "message-tray",
    heroName: "message-tray",
    description: "Interactive phone and envelopes in a message tray",
    hint: "Explore the messages",
  },
} as const;

export function PublicHairlineFigure({
  path,
  presentation = "tab",
}: {
  path: keyof typeof illustrations;
  presentation?: "tab" | "inline" | "hero";
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof IntersectionObserver === "undefined") return;

    let isVisible = false;
    let isScrolling = false;
    let previousActivity: boolean | undefined;
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;

    function sendActivity(force = false) {
      const active = isVisible && !isScrolling && !document.hidden;
      if (!force && active === previousActivity) return;
      previousActivity = active;
      // Sandboxed figures have an opaque origin; only their own window receives this.
      frame?.contentWindow?.postMessage({ type: "mobitron:figure-activity", active }, "*");
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
      sendActivity();
    });
    observer.observe(frame);

    function handleScroll() {
      isScrolling = true;
      sendActivity();
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
        sendActivity();
      }, 160);
    }

    function handleReady(event: MessageEvent<unknown>) {
      if (
        event.source === frame?.contentWindow &&
        event.data !== null && typeof event.data === "object" &&
        "type" in event.data && event.data.type === "mobitron:figure-ready"
      ) {
        sendActivity(true);
      }
    }

    function handleLoad() {
      sendActivity(true);
    }
    function handleVisibilityChange() {
      sendActivity();
    }

    frame.addEventListener("load", handleLoad);
    window.addEventListener("message", handleReady);
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    sendActivity(true);

    return () => {
      observer.disconnect();
      clearTimeout(scrollTimer);
      frame.removeEventListener("load", handleLoad);
      window.removeEventListener("message", handleReady);
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const illustration = illustrations[path];
  const figureName = presentation === "hero" ? illustration.heroName : illustration.name;
  const figureQuery = presentation === "hero"
    ? `?surface=hero${path === "Shop" ? "&layout=shop" : ""}`
    : "?theme=light";

  return (
    <div className={`mobitron-tab-media mobitron-hairline-media${presentation === "inline" ? " is-inline" : presentation === "hero" ? " is-hero" : ""}`}>
      <iframe
        ref={frameRef}
        src={`/mobitron/figures/${figureName}.html${figureQuery}`}
        title={illustration.description}
        className="mobitron-hairline-frame"
        sandbox="allow-scripts"
        loading={presentation === "hero" ? "eager" : "lazy"}
        referrerPolicy="no-referrer"
      />
      {presentation !== "hero" && <span className="mobitron-tab-media-caption">
        {path}
        <span>{illustration.hint}</span>
      </span>}
    </div>
  );
}
