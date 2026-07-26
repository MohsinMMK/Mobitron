"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP);

type PageTransitionProps = Readonly<{
  children: ReactNode;
}>;

export function PageTransition({ children }: PageTransitionProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia(rootRef);

      media.add(
        {
          motionAllowed: "(prefers-reduced-motion: no-preference)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const reduceMotion = context.conditions?.reduceMotion ?? false;
          const targets = gsap.utils.toArray<HTMLElement>("[data-page-intro]");

          if (targets.length === 0) return;

          gsap.from(targets, {
            autoAlpha: 0,
            ...(reduceMotion ? {} : { y: 8 }),
            duration: reduceMotion ? 0.06 : 0.18,
            ease: reduceMotion ? "none" : "power2.out",
            clearProps: reduceMotion
              ? "opacity,visibility"
              : "opacity,visibility,transform",
          });
        },
      );

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return <div ref={rootRef}>{children}</div>;
}
