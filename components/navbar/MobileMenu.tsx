"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";

import { useSessionStatus } from "./useSessionStatus";
import { Logo } from "./Logo";
import { NAV_LINKS } from "@/lib/navigation";
import { AUDIO_TOOLS } from "@/components/tools/tool-data";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/** Four shortcuts so the drawer is a way into the app, not just a link list. */
const QUICK_LINKS = AUDIO_TOOLS.filter((tool) => tool.featured).slice(0, 4);

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  // Same reason as the desktop navbar: the label must match reality.
  const isSignedIn = useSessionStatus();

  /*
   * This drawer was hidden at `md` and up while the navbar's hamburger was
   * hidden only at `xl` and up. Between 768px and 1280px the button was
   * therefore visible and did nothing. Both now switch at `lg`.
   */

  React.useEffect(() => {
    if (!open) return undefined;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="
              fixed
              inset-y-0
              right-0
              z-50
              flex
              w-[86%]
              max-w-sm
              flex-col
              overflow-y-auto
              border-l
              border-paper-border
              bg-paper
              px-5
              pb-6
              pt-5
              shadow-studio-xl
              dark:border-ink-border
              dark:bg-ink
              lg:hidden
            "
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            {/* Ambient light */}
            <div
              aria-hidden="true"
              className="aurora -right-24 -top-24 h-64 w-64 bg-amber/[0.09]"
            />

            <div className="relative mb-8 flex items-center justify-between gap-3">
              <Logo />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="
                  flex
                  h-10
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-paper-border
                  text-graphite-muted
                  transition-colors
                  hover:border-amber/45
                  hover:text-amber
                  dark:border-ink-border
                  dark:text-mist-muted
                  dark:hover:text-amber
                "
              >
                <X className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>

            {/* ---------------------------------------------------------- */}
            {/* PRIMARY LINKS                                              */}
            {/* ---------------------------------------------------------- */}

            <nav aria-label="Mobile" className="relative">
              <ul className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onClose}
                      className="
                        group
                        flex
                        items-center
                        justify-between
                        gap-3
                        rounded-xl
                        px-3
                        py-3
                        font-display
                        text-[17px]
                        font-medium
                        text-graphite
                        transition-colors
                        duration-200
                        hover:bg-amber/10
                        hover:text-amber
                        dark:text-mist
                        dark:hover:text-amber
                      "
                    >
                      {link.label}

                      <ArrowUpRight
                        className="
                          h-4
                          w-4
                          shrink-0
                          text-graphite-faint
                          transition-all
                          duration-200
                          group-hover:translate-x-0.5
                          group-hover:text-amber
                          dark:text-mist-faint
                        "
                        strokeWidth={1.8}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* ---------------------------------------------------------- */}
            {/* QUICK TOOLS                                                */}
            {/* ---------------------------------------------------------- */}

            <div className="relative mt-7">
              <p className="eyebrow mb-3 px-3">Jump to a tool</p>

              <div className="grid grid-cols-2 gap-2">
                {QUICK_LINKS.map((tool) => {
                  const Icon = tool.icon;

                  return (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      onClick={onClose}
                      className="
                        group
                        flex
                        min-w-0
                        flex-col
                        gap-2
                        rounded-xl
                        border
                        border-paper-border
                        bg-paper-surface
                        p-3
                        transition-all
                        duration-200
                        hover:border-amber/45
                        dark:border-ink-border
                        dark:bg-ink-surface
                      "
                    >
                      <span className="icon-tile h-8 w-8">
                        <Icon className="h-4 w-4" strokeWidth={1.8} />
                      </span>

                      <span className="truncate text-[12px] font-medium text-graphite dark:text-mist">
                        {tool.name}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* ---------------------------------------------------------- */}
            {/* ACTIONS                                                    */}
            {/* ---------------------------------------------------------- */}

            <div className="relative mt-auto flex flex-col gap-2.5 border-t border-paper-border pt-6 dark:border-ink-border">
              <Link
                href={isSignedIn ? "/dashboard" : "/sign-in"}
                onClick={onClose}
                className="group btn-quiet h-12"
              >
                {isSignedIn ? "Go to dashboard" : "Sign in"}
              </Link>

              <Link
                href="/sign-up?next=/editor&new=1"
                onClick={onClose}
                className="group btn-brand h-12"
              >
                Get started
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
