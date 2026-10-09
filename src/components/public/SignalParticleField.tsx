"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type SurfaceRect = {
  bottom: number;
  left: number;
  right: number;
  top: number;
};

const surfaceSelector = [
  "[data-signal-surface]",
  ".site-page > section",
  ".site-page > div",
  ".site-footer",
].join(",");

function resolveBackgroundColor(element: Element) {
  let current: Element | null = element;

  while (current) {
    const backgroundColor = window.getComputedStyle(current).backgroundColor;
    const components = backgroundColor.match(/[\d.]+/g)?.map(Number) ?? [];
    const alpha = components.length > 3 ? components[3] : 1;

    if (components.length >= 3 && alpha > 0.02) {
      return components.slice(0, 3);
    }

    current = current.parentElement;
  }

  return null;
}

function isCarbonSurface(element: Element) {
  const color = resolveBackgroundColor(element);
  return Boolean(color && Math.max(...color) <= 38);
}

function deterministicSignal(column: number, row: number) {
  return Math.sin(column * 12.34) * Math.cos(row * 56.78);
}

export function SignalParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || navigator.userAgent.toLowerCase().includes("jsdom")) return;

    let context: CanvasRenderingContext2D | null = null;

    try {
      context = canvas.getContext("2d", { alpha: true });
    } catch (error) {
      console.warn("Mobitron signal field could not initialise Canvas 2D.", error);
      return;
    }

    if (!context) return;

    const fieldCanvas = canvas;
    fieldCanvas.style.visibility = "";
    const drawingContext = context;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let prefersReducedMotion = reducedMotionQuery.matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const pointer = {
      active: false,
      currentX: window.innerWidth * 0.72,
      currentY: window.innerHeight * 0.36,
      targetX: window.innerWidth * 0.72,
      targetY: window.innerHeight * 0.36,
    };

    let animationFrame = 0;
    let carbonSurfaces: Element[] = [];
    let devicePixelRatio = 1;
    let height = 0;
    let lastFrame = 0;
    let surfaceFrame = 0;
    let isScrolling = false;
    let scrollTimer: ReturnType<typeof setTimeout> | undefined;
    let surfaceRects: SurfaceRect[] = [];
    let width = 0;

    function stopAnimation() {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }

    function startAnimation() {
      if (
        animationFrame ||
        isScrolling ||
        prefersReducedMotion ||
        document.hidden ||
        surfaceRects.length === 0
      ) {
        return;
      }

      animationFrame = window.requestAnimationFrame(animate);
    }

    function collectSurfaceRects() {
      surfaceRects = carbonSurfaces
        .map((element) => element.getBoundingClientRect())
        .filter((rect) => rect.bottom > -72 && rect.top < height + 72)
        .map((rect) => ({
          bottom: Math.min(height + 64, rect.bottom + 32),
          left: Math.max(0, rect.left),
          right: Math.min(width, rect.right),
          top: Math.max(-64, rect.top - 32),
        }));

      if (surfaceRects.length === 0) {
        stopAnimation();
        drawingContext.clearRect(0, 0, width, height);
      } else if (prefersReducedMotion) {
        draw(0);
      } else {
        startAnimation();
      }
    }

    function discoverSurfaces() {
      carbonSurfaces = Array.from(document.querySelectorAll(surfaceSelector)).filter(
        (element) => isCarbonSurface(element),
      );
      collectSurfaceRects();
    }

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      devicePixelRatio = Math.min(window.devicePixelRatio || 1, 1.6);
      fieldCanvas.width = Math.round(width * devicePixelRatio);
      fieldCanvas.height = Math.round(height * devicePixelRatio);
      fieldCanvas.style.width = `${width}px`;
      fieldCanvas.style.height = `${height}px`;
      drawingContext.setTransform(
        devicePixelRatio,
        0,
        0,
        devicePixelRatio,
        0,
        0,
      );
      pointer.targetX = width * 0.72;
      pointer.targetY = height * 0.36;
      collectSurfaceRects();
    }

    function scheduleSurfaceCollection() {
      if (surfaceFrame) return;

      surfaceFrame = window.requestAnimationFrame(() => {
        surfaceFrame = 0;
        collectSurfaceRects();
      });
    }

    function clipToSurfaces() {
      drawingContext.beginPath();
      surfaceRects.forEach((rect) => {
        drawingContext.rect(
          rect.left,
          rect.top,
          rect.right - rect.left,
          rect.bottom - rect.top,
        );
      });
      drawingContext.clip();
    }

    function drawConnectivePulses(time: number) {
      const baseRadius = Math.min(width, height) * 0.2;

      for (let ring = 0; ring < 3; ring += 1) {
        const phase = (time * 0.018 + ring * 0.28) % 1;
        const radius = baseRadius * (0.7 + phase * 2.3);
        drawingContext.beginPath();
        drawingContext.arc(
          pointer.currentX,
          pointer.currentY,
          radius,
          -0.72,
          1.08,
        );
        drawingContext.strokeStyle = `rgba(138, 41, 58, ${0.045 * (1 - phase)})`;
        drawingContext.lineWidth = 0.8;
        drawingContext.stroke();
      }
    }

    function draw(timestamp: number) {
      drawingContext.clearRect(0, 0, width, height);
      if (surfaceRects.length === 0) return;

      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.055;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.055;

      const time = timestamp * 0.001;
      const spacing = width < 640 ? 24 : width < 1024 ? 21 : 18;
      const dotRadius = width < 640 ? 0.72 : 0.88;
      const columns = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);

      drawingContext.save();
      clipToSurfaces();
      drawConnectivePulses(time);

      for (let column = 0; column <= columns; column += 1) {
        for (let row = 0; row <= rows; row += 1) {
          const x = column * spacing;
          const y = row * spacing;
          const normalizedX = column * 0.095;
          const normalizedY = row * 0.095;
          const waveOne =
            Math.sin(normalizedX + time * 0.34) *
            Math.cos(normalizedY - time * 0.22);
          const waveTwo = Math.sin(
            normalizedX * 0.54 - normalizedY * 0.48 + time * 0.46,
          );
          const pointerPulse = pointer.active
            ? Math.max(0, 1 - Math.hypot(x - pointer.currentX, y - pointer.currentY) / Math.min(360, width * 0.34)) * 0.62
            : 0;
          const value = waveOne + waveTwo + pointerPulse;

          if (value <= 0.16) continue;

          const signal = deterministicSignal(column, row);
          const alpha = Math.min(0.42, (value - 0.16) * 0.16 + 0.035);
          const radius = dotRadius * (1 + Math.max(0, pointerPulse) * 0.75);

          drawingContext.beginPath();
          drawingContext.arc(x, y, radius, 0, Math.PI * 2);

          if (signal > 0.985) {
            drawingContext.fillStyle = `rgba(169, 72, 89, ${Math.min(0.5, alpha + 0.16)})`;
          } else if (signal < -0.985) {
            drawingContext.fillStyle = `rgba(241, 199, 207, ${Math.min(0.42, alpha + 0.12)})`;
          } else {
            drawingContext.fillStyle = `rgba(104, 29, 42, ${alpha * 0.72})`;
          }

          drawingContext.fill();
        }
      }

      drawingContext.restore();
    }

    function animate(timestamp: number) {
      animationFrame = 0;
      if (document.hidden || isScrolling || prefersReducedMotion || surfaceRects.length === 0) {
        return;
      }

      if (timestamp - lastFrame >= 32) {
        lastFrame = timestamp;
        draw(timestamp);
      }

      animationFrame = window.requestAnimationFrame(animate);
    }

    function handleScroll() {
      if (!isScrolling) {
        isScrolling = true;
        stopAnimation();
        window.cancelAnimationFrame(surfaceFrame);
        surfaceFrame = 0;
        // A fixed canvas would otherwise repaint and show stale section bounds
        // throughout the gesture. Keep the decoration asleep until settling.
        fieldCanvas.style.visibility = "hidden";
      }
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
        fieldCanvas.style.visibility = "";
        collectSurfaceRects();
      }, 160);
    }

    function handlePointerMove(event: PointerEvent) {
      if (coarsePointer || prefersReducedMotion) return;
      pointer.active = true;
      pointer.targetX = event.clientX;
      pointer.targetY = event.clientY;
    }

    function handlePointerLeave() {
      pointer.active = false;
      pointer.targetX = width * 0.72;
      pointer.targetY = height * 0.36;
    }

    function handleReducedMotionChange(event: MediaQueryListEvent) {
      prefersReducedMotion = event.matches;
      stopAnimation();

      if (prefersReducedMotion) {
        draw(0);
      } else {
        startAnimation();
      }
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        stopAnimation();
      } else {
        scheduleSurfaceCollection();
      }
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    resize();
    discoverSurfaces();

    return () => {
      stopAnimation();
      // Client navigation can reuse this canvas during an unfinished gesture.
      fieldCanvas.style.visibility = "";
      window.cancelAnimationFrame(surfaceFrame);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", handleScroll);
      clearTimeout(scrollTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener("change", handleReducedMotionChange);
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      className="site-signal-field"
      aria-hidden="true"
      data-testid="signal-particle-field"
    />
  );
}
