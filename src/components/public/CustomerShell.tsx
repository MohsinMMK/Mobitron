"use client";

import { Dialog } from "@base-ui/react/dialog";
import { siteConfig } from "@/lib/site-config";

import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Home,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { Logo } from "@/components/brand/Logo";
import { PublicColorCanvas } from "@/components/public/PublicColorCanvas";
import { SignalParticleField } from "@/components/public/SignalParticleField";
import { cn } from "@/lib/utils";

type NavigationItem = {
  href: string;
  label: string;
  relatedPaths?: readonly string[];
};

const navigation: NavigationItem[] = [
  { href: "/shop", label: "Shop" },
  {
    href: "/services",
    label: "Services",
    relatedPaths: ["/book", "/how-it-works", "/track", "/status", "/doha"],
  },
  { href: "/business", label: "Business" },
  {
    href: "/about",
    label: "About",
    relatedPaths: ["/why-mobitron", "/company"],
  },
];

const mobileNavigation = [
  { href: "/", label: "Home", icon: Home },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  {
    href: "/services",
    label: "Repair",
    icon: Wrench,
    relatedPaths: ["/book", "/how-it-works"],
  },
  { href: "/business", label: "Business", icon: Building2 },
] as const;

function matchesPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getNavigationCurrent(
  pathname: string,
  item: NavigationItem,
): "page" | "location" | undefined {
  if (matchesPath(pathname, item.href)) return "page";
  if (item.relatedPaths?.some((href) => matchesPath(pathname, href))) {
    return "location";
  }

  return undefined;
}

// React may call a store snapshot repeatedly during one render. The getter must
// return the cached value; hit testing and style reads belong in the subscription.
let scrollSnapshot = 0;

function subscribeToScroll(callback: () => void) {
  let animationFrame = 0;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  let lastSurfaceSample = -Infinity;
  let isLightSurface = false;

  function update(forceSurface = false) {
    animationFrame = 0;
    const now = performance.now();
    if (forceSurface || now - lastSurfaceSample >= 100) {
      lastSurfaceSample = now;
      if (typeof document.elementsFromPoint === "function") {
        const surface = document.elementsFromPoint(window.innerWidth * 0.1, 36)
          .find((element) => element.closest("main, footer"));
        const ink = surface ? window.getComputedStyle(surface).color.match(/[\d.]+/g)?.map(Number) : undefined;
        isLightSurface = Boolean(ink && ink.length >= 3 && (ink[0] + ink[1] + ink[2]) / 3 < 128);
      }
    }
    const next = (window.scrollY > 24 ? 1 : 0) |
      (window.scrollY > Math.max(72, window.innerHeight - 120) ? 2 : 0) |
      (isLightSurface ? 4 : 0);
    if (next !== scrollSnapshot) {
      scrollSnapshot = next;
      callback();
    }
  }

  function scheduleUpdate() {
    if (!animationFrame) animationFrame = window.requestAnimationFrame(() => update());
    clearTimeout(settleTimer);
    // Always reconcile the final surface after scrolling stops, including short
    // movements that ended between the bounded colour samples.
    settleTimer = setTimeout(() => update(true), 120);
  }

  function refreshRouteSurface() {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = window.requestAnimationFrame(() => update(true));
  }

  update(true);
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("orientationchange", scheduleUpdate, { passive: true });
  window.addEventListener("mobitron:route-surface", refreshRouteSurface);
  return () => {
    window.cancelAnimationFrame(animationFrame);
    clearTimeout(settleTimer);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
    window.removeEventListener("orientationchange", scheduleUpdate);
    window.removeEventListener("mobitron:route-surface", refreshRouteSurface);
  };
}

function getScrollSnapshot() {
  return scrollSnapshot;
}

function getServerScrollSnapshot() {
  return 0;
}

function getRouteAnnouncement(pathname: string) {
  if (pathname === "/") return "Mobitron home";
  if (matchesPath(pathname, "/shop")) return "Mobitron shop";
  if (matchesPath(pathname, "/book")) return "Repair request";
  if (matchesPath(pathname, "/how-it-works")) return "How repairs work";
  if (matchesPath(pathname, "/services")) return "Repair services";
  if (matchesPath(pathname, "/business")) return "Business technology";
  if (matchesPath(pathname, "/track")) return "Track a repair";
  if (matchesPath(pathname, "/status")) return "Repair status";
  if (matchesPath(pathname, "/about")) return "About Mobitron";
  if (matchesPath(pathname, "/contact")) return "Contact Mobitron";
  if (matchesPath(pathname, "/blog")) return "Mobitron Blog";
  if (matchesPath(pathname, "/faq")) return "Frequently asked questions";
  if (matchesPath(pathname, "/support")) return "Customer help";
  if (matchesPath(pathname, "/resources") || matchesPath(pathname, "/guides"))
    return "Help and guides";
  return "Mobitron";
}

function NavigationPendingIndicator() {
  const { pending } = useLinkStatus();

  return (
    <span
      className="site-nav-pending"
      data-pending={pending ? "true" : "false"}
      aria-hidden="true"
    />
  );
}

function handleActiveMobileNavigation(
  event: MouseEvent<HTMLAnchorElement>,
  active: boolean,
) {
  if (
    !active ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return;
  }

  event.preventDefault();
  const mainContent = document.getElementById("main-content");
  const reduceMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  mainContent?.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
  mainContent?.focus({ preventScroll: true });
}

function showDesktopNavigationHighlight(
  event: FocusEvent<HTMLAnchorElement> | PointerEvent<HTMLAnchorElement>,
) {
  const link = event.currentTarget;
  const navigationElement = link.closest<HTMLElement>(".site-desktop-nav");

  if (!navigationElement) return;

  navigationElement.style.setProperty(
    "--site-nav-highlight-offset",
    `${link.offsetLeft}px`,
  );
  navigationElement.style.setProperty(
    "--site-nav-highlight-width",
    `${link.offsetWidth}px`,
  );
  navigationElement.dataset.highlightVisible = "true";
}

function hideDesktopNavigationHighlight(navigationElement: HTMLElement) {
  navigationElement.dataset.highlightVisible = "false";
}

function ResponsiveNavigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="site-menu-toggle"
        aria-label="Open navigation menu"
      >
        <span className="site-menu-toggle-label">Menu</span>
        <span className="site-menu-toggle-icon" aria-hidden="true">
          <span />
          <span />
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup className="site-menu-panel" initialFocus={closeRef}>
          <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>
          <div className="site-menu-topbar">
            <Link
              href="/"
              aria-label="Mobitron home"
              className="site-brand-link site-focus-ring"
              onClick={() => setOpen(false)}
            >
              <Logo />
            </Link>
            <Dialog.Close
              ref={closeRef}
              className="site-menu-toggle is-open"
              aria-label="Close navigation menu"
            >
              <span className="site-menu-toggle-label">Close</span>
              <span className="site-menu-toggle-icon" aria-hidden="true">
                <span />
                <span />
              </span>
            </Dialog.Close>
          </div>
          <nav className="site-menu-links" aria-label="Menu navigation">
            {[...navigation, { href: "/contact", label: "Contact" }].map(
              (item, index) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={getNavigationCurrent(pathname, item)}
                  onClick={() => setOpen(false)}
                  style={{ "--menu-item-delay": `${80 + index * 55}ms` } as CSSProperties}
                >
                  <span>{item.label}</span>
                  {item.href === "/contact" && (
                    <ArrowRight size={24} aria-hidden="true" />
                  )}
                  <NavigationPendingIndicator />
                </Link>
              ),
            )}
          </nav>
          <div className="site-menu-contact">
            <p>{siteConfig.address}</p>
            <a href={siteConfig.phoneHref}>{siteConfig.phone}</a>
            <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mobileDockRef = useRef<HTMLElement>(null);
  const scrollState = useSyncExternalStore(
    subscribeToScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );
  const isScrolled = Boolean(scrollState & 1);
  const isPastHero = Boolean(scrollState & 2);
  const isLightHeaderSurface = Boolean(scrollState & 4);
  const isBookingRoute = matchesPath(pathname, "/book");
  const usesIntegratedHero =
    pathname === "/" ||
    pathname === "/about" || pathname === "/contact" ||
    ["/shop", "/services", "/business", "/track", "/how-it-works"].some(
      (href) => matchesPath(pathname, href),
    );
  const usesDarkHero = usesIntegratedHero;
  const usesContextualMobileAction =
    matchesPath(pathname, "/doha") || matchesPath(pathname, "/status");
  const showMobileTabbar = !isBookingRoute && !usesContextualMobileAction;

  useEffect(() => {
    // A client navigation can replace the surface without a scroll event.
    window.dispatchEvent(new Event("mobitron:route-surface"));
  }, [pathname]);

  useEffect(() => {
    const dock = mobileDockRef.current;
    if (!dock || !showMobileTabbar) return;

    let previousScroll = Math.max(0, window.scrollY);
    let directionalDistance = 0;
    let animationFrame = 0;
    let hiddenState: boolean | undefined;
    let maximumScroll = 0;

    function measureScrollExtent() {
      maximumScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }

    function setDockHidden(hidden: boolean) {
      if (!dock || hidden === hiddenState) return;
      hiddenState = hidden;
      dock.dataset.hidden = String(hidden);
      dock.toggleAttribute("inert", hidden);
      if (hidden) dock.setAttribute("aria-hidden", "true");
      else dock.removeAttribute("aria-hidden");
    }

    function updateDirection() {
      animationFrame = 0;
      if (window.innerWidth >= 768) return;
      const currentScroll = Math.min(maximumScroll, Math.max(0, window.scrollY));
      const difference = currentScroll - previousScroll;
      previousScroll = currentScroll;

      if (
        window.innerWidth >= 768 ||
        currentScroll <= 48 ||
        dock?.contains(document.activeElement)
      ) {
        directionalDistance = 0;
        setDockHidden(false);
        return;
      }

      if (difference === 0) return;
      directionalDistance =
        Math.sign(difference) === Math.sign(directionalDistance)
          ? directionalDistance + difference
          : difference;

      if (Math.abs(directionalDistance) >= 12) {
        setDockHidden(directionalDistance > 0 && currentScroll > 80);
        directionalDistance = 0;
      }
    }

    function scheduleDirectionUpdate() {
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(updateDirection);
      }
    }

    function revealDock() {
      measureScrollExtent();
      previousScroll = Math.max(0, window.scrollY);
      directionalDistance = 0;
      setDockHidden(false);
    }

    function revealForKeyboard(event: KeyboardEvent) {
      if (event.key === "Tab") revealDock();
    }

    const resizeObserver = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measureScrollExtent);
    resizeObserver?.observe(document.documentElement);
    revealDock();
    window.addEventListener("scroll", scheduleDirectionUpdate, { passive: true });
    window.addEventListener("resize", revealDock, { passive: true });
    window.addEventListener("keydown", revealForKeyboard);
    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", scheduleDirectionUpdate);
      window.removeEventListener("resize", revealDock);
      window.removeEventListener("keydown", revealForKeyboard);
    };
  }, [pathname, showMobileTabbar]);

  return (
    <div
      className={cn(
        "site-shell flex min-h-dvh flex-col",
        pathname === "/" && "is-home",
        showMobileTabbar && "has-mobile-tabbar",
      )}
    >
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-4 py-3 text-sm font-medium text-[#181d26] shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {!isBookingRoute && !matchesPath(pathname, "/status") && <PublicColorCanvas key={pathname} pathname={pathname} />}
      {usesIntegratedHero && pathname !== "/about" && pathname !== "/contact" && <SignalParticleField />}
      <p
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {getRouteAnnouncement(pathname)}
      </p>
      <header
        className={cn(
          "site-header has-primary-navigation",
          usesIntegratedHero && "is-hero-overlay",
          usesDarkHero && "is-dark-hero",
          isScrolled && "is-scrolled",
          isPastHero && "is-past-hero",
          isLightHeaderSurface && "is-light-surface",
        )}
      >
        <div className="site-header-blur" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="site-header-inner">
          <Link
            href="/"
            aria-label="Mobitron home"
            className="site-brand-link site-focus-ring"
          >
            <Logo />
          </Link>

          <nav
            className="site-desktop-nav"
            aria-label="Primary navigation"
            data-highlight-visible="false"
            onPointerLeave={(event) =>
              hideDesktopNavigationHighlight(event.currentTarget)
            }
            onBlur={(event) => {
              const nextTarget = event.relatedTarget;

              if (
                nextTarget instanceof Node &&
                event.currentTarget.contains(nextTarget)
              ) {
                return;
              }

              hideDesktopNavigationHighlight(event.currentTarget);
            }}
          >
            <span className="site-nav-hover-indicator" aria-hidden="true" />
            {navigation.map((item) => {
              const current = getNavigationCurrent(pathname, item);
              const active = Boolean(current);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={current}
                  className={cn("site-nav-link", active && "is-active")}
                  onPointerEnter={showDesktopNavigationHighlight}
                  onFocus={showDesktopNavigationHighlight}
                >
                  <span className="site-nav-current-dot" aria-hidden="true" />
                  {item.label}
                  <NavigationPendingIndicator />
                </Link>
              );
            })}
          </nav>

          <div className="site-header-controls">
            <Link
              href="/contact"
              className="site-header-contact"
              aria-current={getNavigationCurrent(pathname, {
                href: "/contact",
                label: "Contact",
              })}
            >
              <span className="site-header-contact-label">
                <span className="site-nav-current-dot" aria-hidden="true" />
                Contact
              </span>
              <span
                className="site-header-contact-arrow"
                aria-hidden="true"
              >
                <ArrowRight size={20} />
              </span>
              <NavigationPendingIndicator />
            </Link>
            <ResponsiveNavigation pathname={pathname} />
          </div>
        </div>
      </header>

      <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </div>

      {showMobileTabbar ? (
        <nav
          ref={mobileDockRef}
          data-hidden="false"
          className="site-mobile-tabbar"
          aria-label="Mobile customer navigation"
        >
          {mobileNavigation.map((item) => {
            const current =
              item.href === "/"
                ? pathname === "/"
                  ? "page"
                  : undefined
                : getNavigationCurrent(pathname, item);
            const active = Boolean(current);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current}
                onClick={(event) => handleActiveMobileNavigation(event, active)}
                className={cn("site-mobile-tabbar-link", active && "is-active")}
              >
                <span className="site-mobile-tabbar-icon" aria-hidden="true">
                  <Icon />
                </span>
                <span>{item.label}</span>
                <NavigationPendingIndicator />
              </Link>
            );
          })}
        </nav>
      ) : null}

      {!isBookingRoute ? <CustomerFooter /> : null}
    </div>
  );
}

function CustomerFooter() {
  const footerNavigation = [
    ["Shop devices", "/shop"],
    ["Repair services", "/services"],
    ["Business technology", "/business"],
    ["About Mobitron", "/about"],
    ["Contact Mobitron", "/contact"],
    ["Track repair", "/track"],
  ] as const;
  const helpLinks = [
    ["Book repair", "/book"],
    ["Customer help", "/support"],
    ["FAQs", "/faq"],
    ["Help & guides", "/resources"],
    ["Buying guides", "/guides/buying"],
    ["Technology articles", "/blog"],
    ["Sitemap", "/sitemap"],
  ] as const;

  return (
    <footer className="site-footer" data-signal-surface>
      <div className="site-footer-inner">
        <div className="site-footer-columns">
          <div className="site-footer-lead">
            <h2>Technology for Doha.</h2>
            <p className="site-footer-lead-copy">
              A practical technology partner for devices, repairs, and team
              rollouts in Doha.
            </p>
            <Link href="/contact" className="site-primary-button site-footer-contact-action">
              <span>Contact Mobitron</span>
              <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
            <Link href="/#paths" className="site-footer-cta">
              <span>Choose your path.</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
          <nav aria-label="Footer navigation" className="site-footer-navigation">
            <p className="site-footer-group-label">Navigation</p>
            <div className="site-footer-navigation-links">
              {footerNavigation.map(([label, href]) => (
                <Link href={href} className="site-footer-link" key={href}>
                  {label}
                </Link>
              ))}
            </div>
          </nav>
          <div className="site-footer-contact">
            <a href="#main-content" className="site-footer-back">
              <span>Back to top</span>
              <ArrowUp size={18} aria-hidden="true" />
            </a>
            <p className="site-footer-group-label">Find us</p>
            <address>
              <p>{siteConfig.address}</p>
              <a href={siteConfig.phoneHref}>{siteConfig.phone}</a>
              <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
            </address>
          </div>
        </div>
        <nav aria-label="Customer resources" className="site-footer-resources">
          {helpLinks.map(([label, href]) => (
            <Link href={href} className="site-footer-link" key={href}>{label}</Link>
          ))}
        </nav>
        <div className="site-footer-meta">
          <span>Mobitron · Doha, Qatar</span>
          <span>CR: {siteConfig.commercialRegistration}</span>
          <Link href="/help/warranty-aftercare">Warranty & aftercare questions</Link>
          <Link href="/help/returns-cancellations">Returns & cancellation questions</Link>
        </div>
        <div className="site-footer-wordmark" aria-hidden="true">MOBITRON</div>
      </div>
    </footer>
  );
}
