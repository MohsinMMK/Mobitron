"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type ShopSection = {
  id: string;
  label: string;
};

export function ShopSectionNav({ sections }: { sections: readonly ShopSection[] }) {
  const [activeSectionId, setActiveSectionId] = useState(sections[0]?.id ?? "");
  const navigationInnerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);
    const ratios = new Map<string, number>();
    let observer: IntersectionObserver | null = null;
    let resizeFrame = 0;

    function createObserver() {
      observer?.disconnect();
      ratios.clear();
      const viewportHeight = Math.max(1, window.innerHeight);
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            ratios.set(
              entry.target.id,
              entry.isIntersecting ? entry.intersectionRatio : 0,
            );
          });
          const leadingSection = sections
            .map((section) => ({
              id: section.id,
              ratio: ratios.get(section.id) ?? 0,
            }))
            .filter((section) => section.ratio > 0)
            .sort((left, right) => right.ratio - left.ratio)[0];

          if (leadingSection) setActiveSectionId(leadingSection.id);
        },
        {
          rootMargin: `-${Math.round(viewportHeight * 0.24)}px 0px -${Math.round(viewportHeight * 0.58)}px 0px`,
          threshold: [0, 0.15, 0.35, 0.6],
        },
      );

      elements.forEach((element) => observer?.observe(element));
    }

    function scheduleObserverRefresh() {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        createObserver();
      });
    }

    createObserver();
    window.addEventListener("resize", scheduleObserverRefresh, {
      passive: true,
    });

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(resizeFrame);
      window.removeEventListener("resize", scheduleObserverRefresh);
    };
  }, [sections]);

  useEffect(() => {
    const navigationInner = navigationInnerRef.current;
    const activeIndex = sections.findIndex(
      (section) => section.id === activeSectionId,
    );
    const activeLink = navigationInner?.children.item(activeIndex);

    if (!(activeLink instanceof HTMLElement) || !navigationInner) return;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const left = Math.max(
      0,
      activeLink.offsetLeft -
        (navigationInner.clientWidth - activeLink.clientWidth) / 2,
    );

    if (typeof navigationInner.scrollTo === "function") {
      navigationInner.scrollTo({
        behavior: reduceMotion ? "auto" : "smooth",
        left,
      });
    } else {
      navigationInner.scrollLeft = left;
    }
  }, [activeSectionId, sections]);

  return (
    <nav className="shop-section-nav" aria-label="Shop sections">
      <div ref={navigationInnerRef} className="shop-section-nav-inner">
        {sections.map((section) => {
          const active = section.id === activeSectionId;

          return (
            <Link
              key={section.id}
              href={`#${section.id}`}
              aria-current={active ? "location" : undefined}
              className="shop-section-nav-link"
            >
              {section.label}
              <span className="shop-section-nav-indicator" aria-hidden="true" />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
