"use client";

import { ArrowUpRight, Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";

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
  const [menuOpen, setMenuOpen] = useState(false);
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

  return (
    <div className="site-shell flex min-h-dvh flex-col">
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
            onClick={() => setMenuOpen(false)}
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
            {!isBookingRoute ? (
              <Link
                href="/shop"
                className="site-icon-button hidden sm:inline-flex"
                aria-label="Open shop"
              >
                <ShoppingBag className="size-[18px]" aria-hidden="true" />
              </Link>
            ) : null}
            {isBookingRoute ? (
              <Link href="/services" className="site-header-action">
                Close
              </Link>
            ) : (
              <button
                type="button"
                className="site-icon-button md:hidden"
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                onClick={() => setMenuOpen((current) => !current)}
              >
                {menuOpen ? (
                  <X className="size-5" aria-hidden="true" />
                ) : (
                  <Menu className="size-5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {!isBookingRoute && menuOpen ? (
          <nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            className="site-mobile-nav"
          >
            {navigation.map((item) => {
              const active = matchesPath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn("site-mobile-nav-link", active && "is-active")}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/book"
              className="site-primary-button mt-4"
              onClick={() => setMenuOpen(false)}
            >
              Book a repair
            </Link>
          </nav>
        ) : null}
      </header>

      <div className="flex-1">{children}</div>

      {!isBookingRoute ? <CustomerFooter /> : null}
    </div>
  );
}

function CustomerFooter() {
  return (
    <footer className="site-footer" data-signal-surface>
      <div className="site-footer-inner">
        <div className="site-footer-lead">
          <p className="site-footer-label">Devices · Repairs · Business</p>
          <Link href="/services" className="site-footer-cta">
            <span>What do you need?</span>
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <nav aria-label="Footer navigation" className="site-footer-nav">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} className="site-footer-link">
              {item.label}
            </Link>
          ))}
          <Link href="/book" className="site-footer-link">
            Book repair
          </Link>
        </nav>
        <div className="site-footer-wordmark" aria-hidden="true">
          MOBITR<span>O</span>N
        </div>
        <div className="site-footer-meta">
          <span>Mobitron</span>
          <span>Doha, Qatar</span>
        </div>
      </div>
    </footer>
  );
}
