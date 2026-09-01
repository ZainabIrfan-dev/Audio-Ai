"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

/**
 * Colour-mode switch for the tool header.
 *
 * Both icons are mounted and cross-faded rather than swapped, so the control
 * has a stable size before hydration and there is no flash of the wrong icon.
 */
export function ToolThemeToggle() {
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
      className="
        relative
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        overflow-hidden
        rounded-full
        border
        border-paper-border
        text-graphite-muted
        transition-colors
        duration-300
        hover:border-amber/45
        hover:text-amber
        dark:border-ink-border
        dark:text-mist-muted
        dark:hover:border-amber/45
        dark:hover:text-amber
      "
    >
      <Sun
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-500 ease-studio",
          isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0",
        )}
        strokeWidth={1.8}
      />
      <Moon
        className={cn(
          "absolute h-[17px] w-[17px] transition-all duration-500 ease-studio",
          isDark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100",
        )}
        strokeWidth={1.8}
      />
    </button>
  );
}
