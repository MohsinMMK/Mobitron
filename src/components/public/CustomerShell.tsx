"use client";

import {
  ArrowUp,
  ArrowUpRight,
  Building2,
  Home,
  Search,
  ShoppingBag,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore, type ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { SignalParticleField } from "@/components/public/SignalParticleField";
import { ThemeToggle } from "@/components/public/ThemeToggle";
import { cn } from "@/lib/utils";

type NavigationItem = {
  href: string;
  label: string;
};

const navigation: NavigationItem[] = [
  { href: "/shop", label: "Shop" },
  { href: "/services", label: "Services" },
  { href: "/business", label: "Business" },
  { href: "/track", label: "Track" },
];

const mobileNavigation = [
  { href: "/", label: "Home", icon: Home },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/services", label: "Repair", icon: Wrench },
  { href: "/business", label: "Business", icon: Building2 },
  { href: "/track", label: "Track", icon: Search },
] as const;

function matchesPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function subscribeToScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });

  return () => window.removeEventListener("scroll", callback);
}

function getScrollSnapshot() {
  const isScrolled = window.scrollY > 24;
  const isPastHero = window.scrollY > Math.max(72, window.innerHeight - 120);

  return (isScrolled ? 1 : 0) | (isPastHero ? 2 : 0);
}

function getServerScrollSnapshot() {
  return 0;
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
  const usesDarkHero = usesIntegratedHero && pathname !== "/";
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

      <SignalParticleField />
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
            <nav className="site-desktop-nav" aria-label="Primary navigation">
              {navigation.map((item) => {
                const active = matchesPath(pathname, item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn("site-nav-link", active && "is-active")}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <span className="hidden text-sm text-[var(--site-muted)] md:block">
              Repair request
            </span>
          )}

          <div className="site-header-controls">
            <ThemeToggle />
            {isBookingRoute ? (
              <Link href="/services" className="site-header-action">
                Close
              </Link>
            ) : null}
          </div>
        </div>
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
            const active =
              item.href === "/"
                ? pathname === "/"
                : matchesPath(pathname, item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "site-mobile-tabbar-link",
                  active && "is-active",
                )}
              >
                <Icon aria-hidden="true" />
                <span>{item.label}</span>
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
          <a href="#main-content" className="site-footer-back">
            Back to top
            <ArrowUp aria-hidden="true" />
          </a>
        </div>
        <div className="site-footer-wordmark" aria-hidden="true">
          MOBITR<span>O</span>N
        </div>
        <div className="site-footer-meta">
          <span>Doha, Qatar</span>
        </div>
      </div>
    </footer>
  );
}
