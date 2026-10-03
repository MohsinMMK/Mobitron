"use client";

import { siteConfig } from "@/lib/site-config";

import {
  ChevronDown,
  ArrowUp,
  ArrowUpRight,
  Building2,
  Home,
  Search,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useRef,
  useSyncExternalStore,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { Logo } from "@/components/brand/Logo";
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
    relatedPaths: ["/book", "/how-it-works"],
  },
  { href: "/business", label: "Business" },
  {
    href: "/about",
    label: "About",
    relatedPaths: ["/why-mobitron", "/company"],
  },
  { href: "/blog", label: "Blog" },
  { href: "/track", label: "Track" },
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
  { href: "/track", label: "Track", icon: Search },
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

function subscribeToScroll(callback: () => void) {
  let animationFrame = 0;

  function scheduleUpdate() {
    if (animationFrame) return;

    animationFrame = window.requestAnimationFrame(() => {
      animationFrame = 0;
      callback();
    });
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("orientationchange", scheduleUpdate, {
    passive: true,
  });

  return () => {
    window.cancelAnimationFrame(animationFrame);
    window.removeEventListener("scroll", scheduleUpdate);
    window.removeEventListener("resize", scheduleUpdate);
    window.removeEventListener("orientationchange", scheduleUpdate);
  };
}

function getScrollSnapshot() {
  const isScrolled = window.scrollY > 24;
  const isPastHero = window.scrollY > Math.max(72, window.innerHeight - 120);

  return (isScrolled ? 1 : 0) | (isPastHero ? 2 : 0);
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

function ScrollProgress() {
  const progressRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let animationFrame = 0;

    function updateProgress() {
      animationFrame = 0;
      const scrollableHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(
        1,
        Math.max(0, window.scrollY / scrollableHeight),
      );

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
    }

    function scheduleProgressUpdate() {
      if (animationFrame) return;
      animationFrame = window.requestAnimationFrame(updateProgress);
    }

    window.addEventListener("scroll", scheduleProgressUpdate, {
      passive: true,
    });
    window.addEventListener("resize", scheduleProgressUpdate, {
      passive: true,
    });
    window.addEventListener("orientationchange", scheduleProgressUpdate, {
      passive: true,
    });
    updateProgress();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", scheduleProgressUpdate);
      window.removeEventListener("resize", scheduleProgressUpdate);
      window.removeEventListener("orientationchange", scheduleProgressUpdate);
    };
  }, []);

  return (
    <span
      ref={progressRef}
      className="site-scroll-progress"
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

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const scrollState = useSyncExternalStore(
    subscribeToScroll,
    getScrollSnapshot,
    getServerScrollSnapshot,
  );
  const isScrolled = Boolean(scrollState & 1);
  const isPastHero = Boolean(scrollState & 2);
  const isBookingRoute = matchesPath(pathname, "/book");
  const usesIntegratedHero =
    pathname === "/" ||
    ["/shop", "/services", "/business", "/track", "/how-it-works"].some(
      (href) => matchesPath(pathname, href),
    );
  const usesDarkHero = usesIntegratedHero;
  const usesContextualMobileAction = matchesPath(pathname, "/doha");
  const showMobileTabbar = !isBookingRoute && !usesContextualMobileAction;

  return (
    <div
      className={cn(
        "site-shell flex min-h-dvh flex-col",
        showMobileTabbar && "has-mobile-tabbar",
      )}
    >
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-4 py-3 text-sm font-medium text-[#181d26] shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {usesIntegratedHero && <SignalParticleField />}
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
          "site-header",
          usesIntegratedHero && "is-hero-overlay",
          usesDarkHero && "is-dark-hero",
          isScrolled && "is-scrolled",
          isPastHero && "is-past-hero",
        )}
      >
        <div className="site-header-inner">
          <Link
            href="/"
            aria-label="Mobitron home"
            className="site-brand-link site-focus-ring"
          >
            <Logo />
          </Link>

          {!isBookingRoute ? (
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
                    {item.label}
                    <NavigationPendingIndicator />
                  </Link>
                );
              })}
            </nav>
          ) : (
            <span className="site-header-context hidden text-sm text-[var(--site-muted)] md:block">
              Repair request
            </span>
          )}

          <div className="site-header-controls">
            {isBookingRoute ? (
              <Link href="/services" className="site-header-action">
                Close
              </Link>
            ) : (
              <details className="site-explore-menu">
                <summary>
                  Explore
                  <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <nav aria-label="Website sections">
                  {[
                    { href: "/about", label: "About Mobitron" },
                    { href: "/blog", label: "Blog" },
                    { href: "/faq", label: "FAQs" },
                    { href: "/resources", label: "Help & guides" },
                    { href: "/support", label: "Customer help" },
                    { href: "/contact", label: "Contact" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={getNavigationCurrent(pathname, item)}
                      onClick={(event) =>
                        event.currentTarget
                          .closest("details")
                          ?.removeAttribute("open")
                      }
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </details>
            )}
          </div>
        </div>
        <ScrollProgress />
      </header>

      <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </div>

      {showMobileTabbar ? (
        <nav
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
                <Icon aria-hidden="true" />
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
  return (
    <footer className="site-footer" data-signal-surface>
      <div className="site-footer-inner">
        <div className="site-footer-lead">
          <Link href="/#paths" className="site-footer-cta">
            <span>Choose your path.</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>
          <p className="site-footer-lead-copy">
            A practical technology partner for devices, repairs, and team
            rollouts in Doha.
          </p>
        </div>
        <div className="site-footer-directory">
          <nav aria-label="Explore" className="site-footer-group">
            <p className="site-footer-group-label">Explore</p>
            <div className="site-footer-group-links">
              <Link href="/shop" className="site-footer-link">
                Shop
              </Link>
              <Link href="/business" className="site-footer-link">
                Business
              </Link>
            </div>
          </nav>
          <nav aria-label="Repair shortcuts" className="site-footer-group">
            <p className="site-footer-group-label">Repair</p>
            <div className="site-footer-group-links">
              <Link href="/services" className="site-footer-link">
                Services
              </Link>
              <Link href="/book" className="site-footer-link">
                Book repair
              </Link>
              <Link href="/track" className="site-footer-link">
                Track repair
              </Link>
            </div>
          </nav>
          <nav aria-label="Company" className="site-footer-group">
            <p className="site-footer-group-label">Company</p>
            <div className="site-footer-group-links">
              <Link href="/about" className="site-footer-link">
                About Mobitron
              </Link>
              <Link href="/contact" className="site-footer-link">
                Contact & enquiries
              </Link>
            </div>
          </nav>
          <nav aria-label="Customer help" className="site-footer-group">
            <p className="site-footer-group-label">Customer help</p>
            <div className="site-footer-group-links">
              <Link href="/support" className="site-footer-link">
                Customer help
              </Link>
              <Link href="/faq" className="site-footer-link">
                FAQs
              </Link>
            </div>
          </nav>
          <nav aria-label="Help and guides" className="site-footer-group">
            <p className="site-footer-group-label">Help & guides</p>
            <div className="site-footer-group-links">
              <Link href="/resources" className="site-footer-link">
                Help & guides
              </Link>
              <Link href="/guides/buying" className="site-footer-link">
                Buying guides
              </Link>
              <Link href="/sitemap" className="site-footer-link">
                Sitemap
              </Link>
            </div>
          </nav>
          <nav aria-label="Blog" className="site-footer-group">
            <p className="site-footer-group-label">Blog</p>
            <div className="site-footer-group-links">
              <Link href="/blog" className="site-footer-link">
                Technology articles
              </Link>
            </div>
          </nav>
          <a href="#main-content" className="site-footer-back">
            Back to top
            <ArrowUp aria-hidden="true" />
          </a>
        </div>
        <div className="site-footer-wordmark" aria-hidden="true">
          MOBITR<span>O</span>N
        </div>
        <div className="site-footer-meta">
          <span>Al Mansoura, Doha</span>
          <a href={siteConfig.phoneHref}>{siteConfig.phone}</a>
          <a href={`mailto:${siteConfig.email}`}>{siteConfig.email}</a>
          <span>CR: {siteConfig.commercialRegistration}</span>
          <Link href="/help/warranty-aftercare">
            Warranty & aftercare questions
          </Link>
          <Link href="/help/returns-cancellations">
            Returns & cancellation questions
          </Link>
        </div>
      </div>
    </footer>
  );
}
