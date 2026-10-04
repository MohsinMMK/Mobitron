"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type ColorField = {
  key: string;
  top: number;
  height: number;
  mask: string;
};

const fadeOpacities = [0, 0.025, 0.1, 0.25, 0.5, 0.75, 0.9, 0.975, 1];

function fadeStops(start: number, distance: number, entering: boolean): string[] {
  return fadeOpacities.map((opacity, index) => {
    const alpha = entering ? opacity : 1 - opacity;
    return `rgba(0,0,0,${alpha}) ${start + (index / 8) * distance}px`;
  });
}

/** One document backdrop; sections do not clip or restart their colour wash. */
export function PublicColorCanvas({ pathname }: { pathname: string }) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [fields, setFields] = useState<ColorField[]>([]);

  useEffect(() => {
    const shell = canvasRef.current?.parentElement;
    if (!shell || typeof ResizeObserver === "undefined") return;
    let animationFrame = 0;
    let disposed = false;

    function measureFields() {
      animationFrame = 0;
      if (!shell || disposed) return;
      const page = shell.querySelector<HTMLElement>(".site-page");
      if (!page) {
        setFields((previous) => previous.length ? [] : previous);
        return;
      }
      [page, ...page.querySelectorAll<HTMLElement>("section, .content-opening")].forEach(observeElement);
      const origin = shell.getBoundingClientRect().top;
      const nextFields: ColorField[] = [];
      const opening = page.querySelector<HTMLElement>(
        ".mobitron-hero, .site-integrated-hero, .content-opening",
      );
      if (opening) {
        const openingBounds = opening.getBoundingClientRect();
        const lastCopy = opening.querySelector<HTMLElement>(
          ".mobitron-hero-support, .site-subpage-hero-support, .content-intro",
        );
        const artwork = opening.querySelector<HTMLElement>(".mobitron-hairline-media.is-hero");
        const darkEnd = Math.max(
          lastCopy?.getBoundingClientRect().bottom ?? openingBounds.bottom - 96,
          artwork?.getBoundingClientRect().bottom ?? 0,
        ) - origin + 24;
        const lightContent = page.querySelector<HTMLElement>(
          ".mobitron-path-intro, .site-page-canvas section .site-frame, .site-illustrated-page .about-story, .site-illustrated-page .content-reading-grid",
        );
        const lightStart = lightContent?.getBoundingClientRect().top ?? openingBounds.bottom + 96;
        const fade = Math.max(160, lightStart - origin - darkEnd + 48);
        nextFields.push({
          key: "opening",
          top: 0,
          height: darkEnd + fade,
          mask: `linear-gradient(#000 0px, ${fadeStops(darkEnd, fade, false).join(",")})`,
        });
      }

      page.querySelectorAll<HTMLElement>(".mobitron-proof, .site-maroon-band").forEach((section, index) => {
        const isBand = section.classList.contains("site-maroon-band");
        const content = isBand ? section.querySelector<HTMLElement>(".site-frame") ?? section : section;
        const bounds = content.getBoundingClientRect();
        const bridge = isBand
          ? Number.parseFloat(getComputedStyle(section, "::before").height)
          : section.previousElementSibling?.getBoundingClientRect().height ?? 320;
        const fade = Math.max(192, Math.min(448, bridge || 320));
        const height = bounds.height + fade * 2;
        nextFields.push({
          key: `chapter-${index}`,
          top: bounds.top - origin - fade,
          height,
          mask: `linear-gradient(${[
            ...fadeStops(0, fade, true),
            ...fadeStops(fade + bounds.height, fade, false),
          ].join(",")})`,
        });
      });

      const footer = shell.querySelector<HTMLElement>(".site-footer");
      if (footer) {
        const bounds = footer.getBoundingClientRect();
        const content = footer.querySelector<HTMLElement>(".site-footer-columns");
        const fade = Math.max(240, (content?.getBoundingClientRect().top ?? bounds.top + 352) - bounds.top);
        nextFields.push({
          key: "footer",
          top: bounds.top - origin,
          height: bounds.height,
          mask: `linear-gradient(${fadeStops(0, fade, true).join(",")}, #000 100%)`,
        });
      }
      setFields((previous) => JSON.stringify(previous) === JSON.stringify(nextFields) ? previous : nextFields);
    }

    function scheduleMeasurement() {
      if (!animationFrame) animationFrame = window.requestAnimationFrame(measureFields);
    }

    // Layout changes, font loading, and GSAP pin spacing update the same backdrop.
    const observer = new ResizeObserver(scheduleMeasurement);
    const observedElements = new Set<Element>();
    function observeElement(element: Element) {
      if (observedElements.has(element)) return;
      observedElements.add(element);
      observer.observe(element);
    }
    observeElement(shell);
    const content = shell.querySelector("#main-content");
    const mutations = new MutationObserver(scheduleMeasurement);
    if (content) mutations.observe(content, { childList: true, subtree: true });
    const footer = shell.querySelector<HTMLElement>(".site-footer");
    if (footer) observer.observe(footer);
    window.addEventListener("resize", scheduleMeasurement, { passive: true });
    document.fonts?.ready.then(() => { if (!disposed) scheduleMeasurement(); });
    scheduleMeasurement();
    return () => {
      disposed = true;
      observer.disconnect();
      mutations.disconnect();
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", scheduleMeasurement);
    };
  }, [pathname]);

  return (
    <div ref={canvasRef} className="site-color-canvas" data-ready={fields.length > 0 ? "true" : "false"} aria-hidden="true">
      {fields.map((field) => (
        <div
          key={field.key}
          className={`site-color-field is-${field.key === "opening" || field.key === "footer" ? field.key : "chapter"}`}
          style={{
            top: field.top,
            height: field.height,
            maskImage: field.key === "footer" ? field.mask : `${field.mask}, radial-gradient(ellipse ${field.key === "opening" ? "140% 140% at 35% 0%, #000 50%, rgb(0 0 0 / 90%) 75%" : "120% 55% at 40% 50%, #000 70%, rgb(0 0 0 / 97%) 85%"}, transparent 100%)`,
            maskComposite: "intersect",
          } satisfies CSSProperties}
        />
      ))}
    </div>
  );
}
