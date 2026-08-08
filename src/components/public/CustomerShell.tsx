"use client";

import {
  CalendarPlus,
  House,
  Search,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";

type NavigationItem = {
  href: string;
  label: string;
  icon?: LucideIcon;
};

const desktopNavigation: NavigationItem[] = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Repairs" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/track", label: "Track" },
];

const mobileNavigation: NavigationItem[] = [
  { href: "/", label: "Home", icon: House },
  { href: "/services", label: "Repairs", icon: Wrench },
  { href: "/book", label: "Book", icon: CalendarPlus },
  { href: "/track", label: "Track", icon: Search },
];

function matchesPath(pathname: string, href: string) {
  if (href === "/") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function CustomerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isBookingRoute = matchesPath(pathname, "/book");

  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col bg-white text-[#181d26]",
        !isBookingRoute &&
          "pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0",
      )}
    >
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-4 py-3 text-sm font-medium text-[#181d26] shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      {isBookingRoute ? (
        <BookingHeader />
      ) : (
        <>
          <MobileHeader />
          <DesktopHeader pathname={pathname} />
        </>
      )}

      <div id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </div>

      {!isBookingRoute ? (
        <>
          <CustomerFooter />
          <MobileBottomNavigation pathname={pathname} />
        </>
      ) : null}
    </div>
  );
}

function MobileHeader() {
  return (
    <header className="sticky top-0 z-40 h-14 shrink-0 border-b border-[#dddddd] bg-white md:hidden">
      <div className="flex h-full items-center justify-between px-4">
        <Link
          href="/"
          aria-label="Mobitron home"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
        >
          <Logo />
        </Link>
        <span className="inline-flex min-h-9 items-center rounded-full bg-[#f5e9d4] px-3 text-xs font-medium text-[#7b2b13]">
          Hyderabad
        </span>
      </div>
    </header>
  );
}

function DesktopHeader({ pathname }: { pathname: string }) {
  return (
    <header className="sticky top-0 z-40 hidden h-16 shrink-0 border-b border-[#dddddd] bg-white md:block">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-8">
        <Link
          href="/"
          aria-label="Mobitron home"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
        >
          <Logo />
        </Link>

        <div className="flex items-center gap-6">
          <nav
            aria-label="Customer navigation"
            className="flex h-16 items-stretch gap-1"
          >
            {desktopNavigation.map((item) => {
              const active = matchesPath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center border-b-2 px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#aa2d00]",
                    active
                      ? "border-[#aa2d00] font-medium text-[#181d26]"
                      : "border-transparent font-normal text-[#41454d]",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/book"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#181d26] px-5 text-sm font-medium text-white transition-colors active:bg-[#0d1218] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
          >
            Book repair
          </Link>
        </div>
      </div>
    </header>
  );
}

function BookingHeader() {
  return (
    <header className="sticky top-0 z-40 h-16 shrink-0 border-b border-[#dddddd] bg-white">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="Mobitron home"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
        >
          <Logo />
        </Link>
        <Link
          href="/"
          aria-label="Close booking and return home"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#dddddd] bg-white px-4 text-sm font-medium text-[#181d26] active:bg-[#f8fafc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#aa2d00] focus-visible:ring-offset-2"
        >
          <X className="size-4" aria-hidden="true" />
          Close
        </Link>
      </div>
    </header>
  );
}

function MobileBottomNavigation({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Mobile customer navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#dddddd] bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="mx-auto grid min-h-16 max-w-lg grid-cols-4">
        {mobileNavigation.map((item) => {
          const active = matchesPath(pathname, item.href);
          const Icon = item.icon;
          const isBookItem = item.href === "/book";

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 border-t-2 px-1 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#aa2d00]",
                active
                  ? "border-[#aa2d00] font-medium text-[#181d26]"
                  : "border-transparent font-normal text-[#41454d]",
              )}
            >
              <span
                className={cn(
                  "grid size-7 place-items-center rounded-lg",
                  isBookItem
                    ? "bg-[#181d26] text-white"
                    : active
                      ? "text-[#aa2d00]"
                      : "text-[#41454d]",
                )}
              >
                {Icon ? (
                  <Icon className="size-[18px]" aria-hidden="true" />
                ) : null}
              </span>
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function CustomerFooter() {
  return (
    <footer className="border-t border-[#dddddd] bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-[#41454d] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span>Mobitron · Hyderabad</span>
      </div>
    </footer>
  );
}
