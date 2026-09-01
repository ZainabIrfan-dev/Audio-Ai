"use client";

import Link from "next/link";
import { ChevronRight, Crown, Sparkles } from "lucide-react";

import { useAccount } from "@/components/providers/SessionProvider";
import { Avatar } from "./Avatar";
import { Logo } from "@/components/navbar/Logo";
import { NAV_GROUPS, type SidebarActive } from "./nav-data";

export type { SidebarActive };

export function Sidebar({ active }: { active: SidebarActive }) {
  const account = useAccount();
  // `account.plan` is a display label ("Free" / "Pro" / "Business"), not the
  // raw Firestore value, so this compares case-insensitively.
  const isPaid = account.plan.toLowerCase() !== "free";

  return (
    <aside
      className="
        sticky
        top-0
        hidden
        h-screen
        w-[268px]
        shrink-0
        flex-col
        border-r
        border-paper-border
        bg-paper
        px-4
        py-5
        dark:border-ink-border
        dark:bg-ink
        lg:flex
      "
    >
      {/* Logo */}
      <div className="px-1 pb-7">
        <Logo />
      </div>

      {/* ================================================================ */}
      {/* NAVIGATION                                                       */}
      {/* ================================================================ */}

      <nav aria-label="Dashboard" className="flex flex-col gap-6 overflow-y-auto">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-2 px-3 font-mono text-[8.5px] font-semibold uppercase tracking-[0.2em] text-graphite-faint dark:text-mist-faint">
              {group.label}
            </p>

            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === active;

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`
                        group
                        relative
                        flex
                        min-w-0
                        items-center
                        gap-3
                        rounded-xl
                        px-3
                        py-2.5
                        transition-all
                        duration-300
                        ease-studio
                        ${
                          isActive
                            ? "bg-amber/10 text-amber"
                            : "text-graphite-muted hover:bg-paper-raised hover:text-graphite dark:text-mist-muted dark:hover:bg-ink-raised dark:hover:text-mist"
                        }
                      `}
                    >
                      {/* Active rail on the leading edge — clearer than the
                          trailing dot it replaces, which was easy to miss. */}
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-amber"
                        />
                      )}

                      <Icon
                        className="h-[17px] w-[17px] shrink-0 transition-transform duration-300 ease-studio group-hover:scale-110"
                        strokeWidth={1.75}
                      />

                      <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium">
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ================================================================ */}
      {/* UPGRADE                                                          */}
      {/* ================================================================ */}

      {/*
        This card used to render for everybody, so a Business subscriber was
        still being sold an upgrade. It now only appears to accounts that
        actually have somewhere to upgrade to.
      */}
      {!isPaid && (
        <div className="relative mt-auto overflow-hidden rounded-2xl border border-amber/30 bg-amber/[0.05] p-4">
          <div
            aria-hidden="true"
            className="aurora -right-10 -top-10 h-28 w-28 bg-amber/25"
          />

          <div className="relative flex items-center gap-2.5">
            <span className="icon-tile h-9 w-9">
              <Crown className="h-4 w-4" strokeWidth={1.7} />
            </span>

            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-graphite dark:text-mist">
                Go Pro
              </p>
              <p className="truncate text-[11px] leading-4 text-graphite-muted dark:text-mist-muted">
                Higher limits &amp; priority
              </p>
            </div>
          </div>

          {/*
            This was a plain <button> with no handler, so clicking "Upgrade"
            did nothing. There is no checkout to send anyone to yet, but the
            pricing section is real — so it points there instead of silently
            failing.
          */}
          <Link href="/pricing" className="group btn-brand relative mt-3 h-9 w-full text-xs">
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
            Upgrade
          </Link>
        </div>
      )}

      {/* ================================================================ */}
      {/* PROFILE                                                          */}
      {/* ================================================================ */}

      <Link
        href="/settings"
        className={`
          group
          flex
          items-center
          gap-2.5
          rounded-2xl
          border
          border-paper-border
          bg-paper-surface
          p-2.5
          transition-all
          duration-300
          ease-studio
          hover:border-amber/40
          hover:shadow-studio
          dark:border-ink-border
          dark:bg-ink-surface
          dark:hover:border-amber/40
          ${isPaid ? "mt-auto" : "mt-3"}
        `}
      >
        <Avatar size={38} />

        <div className="min-w-0 flex-1">
          <p className="truncate text-[12.5px] font-semibold text-graphite dark:text-mist">
            {account.name}
          </p>
          <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-graphite-faint dark:text-mist-faint">
            {account.plan} plan
          </p>
        </div>

        <ChevronRight
          className="h-4 w-4 shrink-0 text-graphite-faint transition-transform duration-300 group-hover:translate-x-0.5 dark:text-mist-faint"
          strokeWidth={1.8}
        />
      </Link>
    </aside>
  );
}
