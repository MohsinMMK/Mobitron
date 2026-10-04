"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";

export function HomeExperience({ children }: { children: ReactNode }) {
  const pageRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const introTimeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const page = pageRef.current;
    const intro = introRef.current;
    if (!page || !intro || typeof window.matchMedia !== "function") return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const hero = page.querySelector<HTMLElement>(".mobitron-hero");
      const headerLogo = document.querySelector<HTMLElement>(
        ".site-brand-link .site-logo",
      );
      const lockup = intro.querySelector<HTMLElement>(".mobitron-intro-lockup");
      const backdrop = intro.querySelector<HTMLElement>(
        ".mobitron-intro-backdrop",
      );
      const finishIntro = () => {
        intro.hidden = true;
        if (headerLogo) gsap.set(headerLogo, { clearProps: "visibility" });
        introTimeline.current = null;
        if (fallbackTimer) clearTimeout(fallbackTimer);
      };

      // Deep links and restored scroll positions should go straight to their content.
      if (
        window.scrollY < 24 &&
        !window.location.hash &&
        headerLogo &&
        lockup
      ) {
        intro.hidden = false;
        const origin = lockup.getBoundingClientRect();
        gsap.set(headerLogo, { visibility: "hidden" });
        gsap.set(lockup, { transformOrigin: "left top" });
        introTimeline.current = gsap.timeline({ onComplete: finishIntro });
        introTimeline.current
          .from(lockup, {
            autoAlpha: 0,
            y: 28,
            duration: 0.6,
            ease: "power3.out",
          })
          .to(
            lockup,
            {
              x: () => headerLogo.getBoundingClientRect().left - origin.left,
              y: () => headerLogo.getBoundingClientRect().top - origin.top,
              scale: () =>
                headerLogo.getBoundingClientRect().width / origin.width,
              duration: 1.15,
              ease: "power4.inOut",
            },
            1.05,
          )
          .to(
            backdrop,
            {
              clipPath: "inset(0 0 100% 0)",
              duration: 1,
              ease: "power3.inOut",
            },
            1.15,
          )
          .from(
            page.querySelectorAll("[data-home-line]"),
            {
              yPercent: 105,
              duration: 0.85,
              stagger: 0.08,
              ease: "power3.out",
            },
            1.65,
          )
          .from(hero?.querySelector(".is-hero") ?? [], {
            autoAlpha: 0,
            y: 32,
            duration: 1.1,
            ease: "power3.out",
          }, 1.65);
        fallbackTimer = setTimeout(finishIntro, 4500);
        window.addEventListener("resize", finishIntro, { once: true });
      }

      if (hero) {
        gsap.to(hero.querySelector("[data-color-tide]"), {
          xPercent: -18,
          yPercent: -10,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });
        gsap.to(hero.querySelector(".mobitron-hero-heading"), {
          y: -64,
          opacity: 0.2,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "35% top",
            end: "bottom top",
            scrub: 1,
          },
        });
      }
      if (hero) {
        gsap.to(hero.querySelector(".is-hero"), {
          y: -40,
          ease: "none",
          scrollTrigger: {
            trigger: hero,
            start: "35% top",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      }
      const selector = page.querySelector(".mobitron-paths-section");
      if (selector) {
        gsap.timeline({
          scrollTrigger: { trigger: selector, start: "top 85%", end: "top 20%", scrub: 1 },
        })
          .fromTo(
            selector.querySelector(".mobitron-path-intro"),
            { y: 36 },
            { y: 0, ease: "power3.out" },
            0,
          )
          .fromTo(
            selector.querySelector(".mobitron-tab-stage"),
            { clipPath: "inset(8% 0 8% 0)" },
            { clipPath: "inset(0% 0 0% 0)", ease: "power3.out" },
            0,
          );
      }
      const resources = page.querySelector(".content-home-resources");
      if (resources) {
        gsap.fromTo(
          resources.querySelector(".content-home-heading"),
          { clipPath: "inset(0 10% 0 0)", y: 24 },
          {
            clipPath: "inset(0% 0% 0% 0%)", y: 0, ease: "power3.out",
            scrollTrigger: { trigger: resources, start: "top 85%", end: "top 35%", scrub: 0.8 },
          },
        );
      }
      const footerWordmark = document.querySelector(".site-footer-wordmark");
      if (footerWordmark) {
        gsap.fromTo(footerWordmark, { clipPath: "inset(0 0 55% 0)", y: 20 }, {
          clipPath: "inset(0% 0% 0% 0%)", y: 0, ease: "power3.out",
          scrollTrigger: { trigger: footerWordmark, start: "top 95%", end: "bottom 95%", scrub: 1 },
        });
      }
      const stopForInteraction = () => {
        introTimeline.current?.progress(1);
        finishIntro();
      };
      window.addEventListener("wheel", stopForInteraction, {
        passive: true,
        once: true,
      });
      window.addEventListener("touchstart", stopForInteraction, {
        passive: true,
        once: true,
      });
      const handleKeyboard = (event: KeyboardEvent) => {
        if (event.key === "Escape" || event.key === "Tab") stopForInteraction();
      };
      window.addEventListener("keydown", handleKeyboard);
      return () => {
        window.removeEventListener("wheel", stopForInteraction);
        window.removeEventListener("touchstart", stopForInteraction);
        window.removeEventListener("keydown", handleKeyboard);
        window.removeEventListener("resize", finishIntro);
        finishIntro();
      };
    });
    media.add({
      desktop: "(min-width: 1024px) and (min-height: 700px)",
      motion: "(prefers-reduced-motion: no-preference)",
    }, (context) => {
      if (!context.conditions?.motion) return;
      const proof = page.querySelector<HTMLElement>(".mobitron-proof");
      const proofInner = proof?.querySelector<HTMLElement>(".mobitron-proof-inner");
      if (!proof || !proofInner) return;
      const rows = proof.querySelectorAll<HTMLElement>(".mobitron-proof-row");
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: proofInner,
          start: context.conditions.desktop ? "top 22%" : "top 75%",
          end: context.conditions.desktop ? "+=600" : "bottom 35%",
          pin: context.conditions.desktop ? proofInner : false,
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
      timeline.fromTo(
        proof.querySelector("[data-proof-wash]"),
        { opacity: 0.3 },
        { opacity: 1, duration: 3, ease: "sine.inOut" },
        0,
      );
      rows.forEach((row, index) => {
        timeline.fromTo(
          row,
          { opacity: 0.65, x: 12 },
          { opacity: 1, x: 0, duration: 0.7, ease: "power3.out" },
          index,
        ).fromTo(
          row.querySelector(".mobitron-proof-progress"),
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power2.out" },
          index,
        );
      });
    });
    return () => {
      media.revert();
      if (fallbackTimer) clearTimeout(fallbackTimer);
      introTimeline.current = null;
    };
  }, []);

  return (
    <main
      ref={pageRef}
      className="site-page mobitron-home"
      data-testid="landing-page"
    >
      <div ref={introRef} className="mobitron-intro" hidden>
        <div className="mobitron-intro-backdrop" aria-hidden="true" />
        <div className="mobitron-intro-lockup" aria-hidden="true">
          <Logo />
        </div>
      </div>
      {children}
    </main>
  );
}
