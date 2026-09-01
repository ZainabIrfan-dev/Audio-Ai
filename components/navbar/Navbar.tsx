"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Moon, Sun } from "lucide-react";

import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { useSessionStatus } from "./useSessionStatus";
import { NAV_LINKS } from "@/lib/navigation";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

/**
 * Site navbar.
 *
 * This was a floating glass rail — a rounded, bordered, blurred capsule with
 * a glow behind it, holding a second rounded, bordered pill group of nav
 * links, which in turn held a third rounded pill around whichever link was
 * active. Three nested capsules to say "you are on the pricing page", inside
 * a bar that already had a border of its own.
 *
 * It is a flat bar now — no border, no glow, nothing but a blurred backdrop
 * so page content dims as it passes beneath. The active link is marked by a
 * rule under the label, which is where a reader already looks, and the links
 * sit centred on the bar. Nav labels are small mono caps so they read as
 * signage rather than as buttons competing with the real one on the right.
 */

function ThemeControl({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={
        mounted
          ? `Switch to ${isDark ? "light" : "dark"} mode`
          : "Toggle colour mode"
      }
      className={cn("btn-icon relative overflow-hidden", className)}
    >
      {/* Both icons are mounted and cross-faded, so the button never
          reflows and there is no hydration flash. */}
      <Sun
        className={cn(
          "absolute h-[16px] w-[16px] transition-all duration-500 ease-studio",
          isDark
            ? "rotate-0 scale-100 opacity-100"
            : "-rotate-90 scale-50 opacity-0",
        )}
        strokeWidth={1.8}
      />
      <Moon
        className={cn(
          "absolute h-[16px] w-[16px] transition-all duration-500 ease-studio",
          isDark
            ? "rotate-90 scale-50 opacity-0"
            : "rotate-0 scale-100 opacity-100",
        )}
        strokeWidth={1.8}
      />
    </button>
  );
}

export function Navbar() {
  /*
   * The navbar used to render "Sign In" unconditionally, so a signed-in
   * visitor was told they were signed out — and then the CTA correctly took
   * them straight to the editor, which looked like the gate was broken. It
   * was not: the label was.
   */
  const isSignedIn = useSessionStatus();

  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = React.useState(false);

  /*
   * Every nav link is a real route now that the landing page's hash sections
   * have their own pages, so the active link is just the current path. This
   * replaced an IntersectionObserver scroll-spy that watched #pricing, #faq
   * and friends — sections which no longer exist on any single page.
   */
  const isLinkActive = (href: string) => pathname === href;

  return (
    <header
      className="
        sticky
        top-0
        z-50
        w-full
        bg-paper/85
        backdrop-blur-xl
        dark:bg-ink/85
      "
    >
      <div className="container-studio relative flex h-16 items-center gap-4 sm:h-[68px] sm:gap-6">
        {/* ============================================================== */}
        {/* LOGO                                                           */}
        {/* ============================================================== */}

        <div className="min-w-0 shrink-0">
          <Logo />
        </div>

        {/* ============================================================== */}
        {/* DESKTOP NAVIGATION                                             */}
        {/* ============================================================== */}

        {/*
         * Absolutely centred on the bar rather than laid out after the logo.
         * In flow, the nav's midpoint is pushed right by however wide the
         * logo happens to be and pulled left by the controls on the other
         * side, so "centred" drifts with the sign-in label's length.
         */}
        <nav
          aria-label="Primary"
          className="
            absolute
            left-1/2
            hidden
            -translate-x-1/2
            items-center
            gap-7
            lg:flex
          "
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  `
                    group
                    relative
                    whitespace-nowrap
                    py-1
                    font-mono
                    text-[10.5px]
                    font-semibold
                    uppercase
                    tracking-wider2
                    transition-colors
                    duration-200
                  `,
                  active
                    ? "text-graphite dark:text-mist"
                    : "text-graphite-muted hover:text-graphite dark:text-mist-muted dark:hover:text-mist",
                )}
              >
                {link.label}

                {/* Underline rule. Always rendered so the label never shifts;
                    it grows from nothing on hover and is full width when the
                    link is the current page. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    `
                      absolute
                      -bottom-1
                      left-0
                      h-[2px]
                      bg-amber
                      transition-all
                      duration-300
                      ease-studio
                    `,
                    active ? "w-full" : "w-0 group-hover:w-full",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* ============================================================== */}
        {/* RIGHT CONTROLS                                                 */}
        {/* ============================================================== */}

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-2.5">
          <Link
            href={isSignedIn ? "/dashboard" : "/sign-in"}
            className="
              hidden
              font-mono
              text-[10.5px]
              font-semibold
              uppercase
              tracking-wider2
              text-graphite-muted
              transition-colors
              duration-200
              hover:text-amber
              dark:text-mist-muted
              dark:hover:text-amber
              sm:inline-flex
            "
          >
            {isSignedIn ? "Dashboard" : "Sign in"}
          </Link>

          <ThemeControl />

          {/* Always the sign-up form, even when a session exists, so it can
              be used to create an additional account. */}
          <Link
            href="/sign-up?next=/editor&new=1"
            className="btn-brand hidden h-9 px-4 text-[12.5px] sm:inline-flex"
          >
            <span className="whitespace-nowrap">Get started</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
          </Link>

          {/* -------------------------------------------------------- */}
          {/* MOBILE TRIGGER                                           */}
          {/* -------------------------------------------------------- */}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            className="btn-icon lg:hidden"
          >
            <Menu className="h-[17px] w-[17px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
