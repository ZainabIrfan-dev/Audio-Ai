"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AudioTool, ToolCategory } from "./tool-data";

interface ToolCardProps {
  tool: AudioTool;
  featured?: boolean;
}

/**
 * Each category gets its own accent so a grid of nineteen cards reads as
 * three groups at a glance rather than one undifferentiated wall.
 *
 * Written out in full rather than interpolated because Tailwind scans source
 * text for class names — a template literal like `text-${accent}` produces
 * nothing at build time.
 */
const CATEGORY_STYLES: Record<
  ToolCategory,
  { tile: string; hover: string; label: string }
> = {
  Audio: {
    tile: "border-amber/25 bg-amber/10 text-amber",
    hover: "hover:border-amber/45",
    label: "text-amber",
  },
  Video: {
    tile: "border-iris/25 bg-iris/10 text-iris",
    hover: "hover:border-iris/45",
    label: "text-iris",
  },
  Other: {
    tile: "border-slate/25 bg-slate/10 text-slate",
    hover: "hover:border-slate/45",
    label: "text-slate",
  },
  AI: {
    tile: "border-cyan/25 bg-cyan/10 text-cyan",
    hover: "hover:border-cyan/45",
    label: "text-cyan",
  },
};

/**
 * One tool, as a horizontal row.
 *
 * This replaced a tall card that stacked an icon tile, an 8px badge, a
 * two-line description and a category footer over four rows — roughly 150px
 * of height to carry about a dozen words. Nineteen of those meant scrolling
 * past three screens of mostly padding to see the whole toolkit, and the
 * category footer repeated a label that the section heading above already
 * states nineteen times over.
 *
 * The row keeps the icon as the only fixed-width element and lets the name
 * and description share the remaining space, so three columns of these fit
 * the toolkit into roughly one screen.
 *
 * The first pass at that row overshot: 14px of padding around a 36px icon
 * made a strip barely taller than one line of body text, and nineteen of
 * them read as a settings list rather than as things you click. The padding,
 * icon and type are all a step up from that — same layout, enough box around
 * it to look like a target.
 */
export function ToolCard({ tool, featured = false }: ToolCardProps) {
  const Icon = tool.icon;
  const accent = CATEGORY_STYLES[tool.category];

  return (
    <Link
      href={tool.href}
      aria-label={`Open ${tool.name}`}
      className={`
        group
        relative
        flex
        min-w-0
        items-start
        gap-4
        overflow-hidden
        rounded-2xl
        border
        border-paper-border
        bg-paper-surface
        p-5
        transition-all
        duration-300
        ease-studio
        hover:-translate-y-0.5
        hover:shadow-studio
        dark:border-ink-border
        dark:bg-ink-surface
        ${accent.hover}
        ${featured ? "ring-1 ring-inset ring-amber/15" : ""}
      `}
    >
      {/* Icon ---------------------------------------------------------- */}
      <span
        className={`
          flex
          h-11
          w-11
          shrink-0
          items-center
          justify-center
          rounded-xl
          border
          transition-transform
          duration-300
          ease-studio
          group-hover:scale-105
          ${accent.tile}
        `}
      >
        <Icon className="h-[19px] w-[19px]" strokeWidth={1.8} />
      </span>

      {/* Copy ---------------------------------------------------------- */}
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 truncate font-display text-[15px] font-semibold tracking-[-0.01em] text-graphite dark:text-mist">
            {tool.name}
          </span>

          {tool.badge && (
            <span
              className={`
                shrink-0
                rounded-full
                border
                border-paper-border
                px-1.5
                py-px
                font-mono
                text-[8px]
                font-semibold
                uppercase
                tracking-[0.12em]
                dark:border-ink-border
                ${accent.label}
              `}
            >
              {tool.badge}
            </span>
          )}
        </span>

        <span className="mt-1.5 block line-clamp-2 text-[12.5px] leading-5 text-graphite-muted dark:text-mist-muted">
          {tool.description}
        </span>
      </span>

      {/* Affordance ---------------------------------------------------- */}
      <ArrowRight
        aria-hidden="true"
        className="
          mt-3.5
          h-4
          w-4
          shrink-0
          -translate-x-1
          text-graphite-faint
          opacity-0
          transition-all
          duration-300
          ease-studio
          group-hover:translate-x-0
          group-hover:opacity-100
          dark:text-mist-faint
        "
        strokeWidth={2.2}
      />
    </Link>
  );
}
