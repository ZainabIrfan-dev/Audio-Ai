"use client";

import Link from "next/link";
import {
  MARK_BARS,
  MARK_HEIGHT,
  MARK_SPARKS,
  MARK_WIDTH,
} from "@/lib/brand";

/**
 * The brand mark and wordmark.
 *
 * The geometry is imported from lib/brand.ts rather than restated here. It
 * used to be duplicated — the same coordinates in two files — so the navbar
 * and the generated icon / OG image could drift apart the moment either was
 * touched.
 *
 * The tile the mark used to sit in is gone. It was a bordered, rounded box
 * with its own hover glow sitting immediately inside the navbar's own
 * bordered, rounded box — two nested containers arguing about which one was
 * the edge of the logo. The mark now sits directly on the bar.
 */
export function Logo({
  compact = false,
}: {
  /** Mark only, no wordmark. Used where horizontal room is tight. */
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      aria-label="Audio AI home"
      className="group flex min-w-0 items-center gap-2.5"
    >
      {/* ================================================================ */}
      {/* MARK                                                             */}
      {/* ================================================================ */}

      <svg
        viewBox={`0 0 ${MARK_WIDTH} ${MARK_HEIGHT}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="
          h-[26px]
          w-[26px]
          shrink-0
          transition-transform
          duration-500
          ease-studio
          group-hover:scale-105
          sm:h-[28px]
          sm:w-[28px]
        "
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="aiMarkGradient" x1="0" y1="0" x2={MARK_WIDTH} y2="0">
            <stop offset="0%" stopColor="hsl(var(--brand-strong))" />
            <stop offset="45%" stopColor="hsl(var(--brand))" />
            <stop offset="100%" stopColor="hsl(var(--iris))" />
          </linearGradient>
        </defs>

        <g fill="url(#aiMarkGradient)">
          {MARK_BARS.map((bar) => (
            <rect
              key={`bar-${bar.x}`}
              x={bar.x}
              y={(MARK_HEIGHT - bar.height) / 2}
              width={bar.width}
              height={bar.height}
              rx={bar.width / 2}
            />
          ))}

          {MARK_SPARKS.map((spark) => (
            <rect
              key={`spark-${spark.cx}`}
              x={spark.cx - spark.size / 2}
              y={spark.cy - spark.size / 2}
              width={spark.size}
              height={spark.size}
              rx={spark.radius}
              transform={`rotate(45 ${spark.cx} ${spark.cy})`}
            />
          ))}
        </g>
      </svg>

      {/* ================================================================ */}
      {/* WORDMARK                                                         */}
      {/* ================================================================ */}

      {!compact && (
        <span className="flex min-w-0 items-baseline gap-1.5">
          <span
            className="
              font-display
              text-[17px]
              font-semibold
              tracking-tightest
              text-graphite
              transition-colors
              duration-300
              dark:text-mist
              sm:text-[18px]
            "
          >
            Audio
          </span>

          <span
            className="
              font-display
              text-[17px]
              font-semibold
              tracking-tightest
              text-amber
              sm:text-[18px]
            "
          >
            AI
          </span>
        </span>
      )}
    </Link>
  );
}
