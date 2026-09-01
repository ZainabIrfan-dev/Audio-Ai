"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Plus, Search, X } from "lucide-react";

import { AccountMenu } from "./AccountMenu";
import { MobileDrawer } from "./MobileDrawer";
import { ToolThemeToggle } from "@/components/tools/ToolThemeToggle";

interface TopbarProps {
  title: string;
  subtitle?: string;
  searchPlaceholder?: string;
  /** Controlled search value. Omit both search props to hide the field. */
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Where the primary action button goes. */
  newProjectHref?: string;
}

export function Topbar({
  title,
  subtitle = "Audio AI",
  searchPlaceholder = "Search projects...",
  searchValue,
  onSearchChange,
  newProjectHref = "/editor",
}: TopbarProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isSearchEnabled = typeof onSearchChange === "function";
  const value = searchValue ?? "";

  return (
    <>
      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
      />

      <header
        className="
          sticky
          top-0
          z-30
          border-b
          border-paper-border/80
          bg-paper/85
          backdrop-blur-xl
          dark:border-ink-border/80
          dark:bg-ink/80
        "
      >
        <div className="container-studio flex h-[72px] items-center gap-3 sm:gap-4">
          {/* Mobile menu */}
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={isDrawerOpen}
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
              duration-200
              hover:border-amber/45
              hover:text-amber
              dark:border-ink-border
              dark:text-mist-muted
              dark:hover:border-amber/45
              dark:hover:text-amber
              lg:hidden
            "
          >
            <Menu className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </button>

          {/* Title */}
          <div className="min-w-0">
            <p className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-graphite-faint dark:text-mist-faint">
              {subtitle}
            </p>
            <h1 className="truncate font-display text-lg font-semibold tracking-[-0.025em] text-graphite dark:text-mist sm:text-xl">
              {title}
            </h1>
          </div>

          {/* Search */}
          {isSearchEnabled && (
            <label className="relative ml-auto hidden w-full max-w-[280px] shrink-0 sm:block">
              <span className="sr-only">Search</span>

              <Search
                aria-hidden="true"
                className="
                  pointer-events-none
                  absolute
                  left-4
                  top-1/2
                  h-4
                  w-4
                  -translate-y-1/2
                  text-graphite-faint
                  dark:text-mist-faint
                "
              />

              <input
                type="search"
                value={value}
                onChange={(event) => onSearchChange?.(event.target.value)}
                placeholder={searchPlaceholder}
                className="field-input h-11 rounded-full pl-11 pr-10"
              />

              {value.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  aria-label="Clear search"
                  className="
                    absolute
                    right-3
                    top-1/2
                    flex
                    h-6
                    w-6
                    -translate-y-1/2
                    items-center
                    justify-center
                    rounded-full
                    text-graphite-faint
                    transition-colors
                    hover:text-amber
                    dark:text-mist-faint
                    dark:hover:text-amber
                  "
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.2} />
                </button>
              )}
            </label>
          )}

          {/* Actions */}
          <div
            className={`flex shrink-0 items-center gap-2 ${
              isSearchEnabled ? "sm:ml-0 ml-auto" : "ml-auto"
            }`}
          >
            <ToolThemeToggle />

            <Link
              href={newProjectHref}
              aria-label="New project"
              className="group btn-brand h-10 px-3.5 text-[12.5px] sm:px-4"
            >
              <Plus className="h-4 w-4" strokeWidth={2.2} />
              <span className="hidden sm:inline">New project</span>
            </Link>

            {/*
              A notification bell used to sit here with a permanent amber dot,
              so every account looked like it had something unread — forever.
              There is no notification system behind it, so both the button and
              its indicator are gone rather than faking a feature.
            */}
            <AccountMenu />
          </div>
        </div>
      </header>
    </>
  );
}
