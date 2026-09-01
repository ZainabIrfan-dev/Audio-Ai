"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, X } from "lucide-react";

import { ToolCard } from "./ToolCard";
import {
  AUDIO_TOOLS,
  TOOL_CATEGORIES,
  type ToolCategory,
} from "./tool-data";

const TABS: ("All" | ToolCategory)[] = ["All", ...TOOL_CATEGORIES];

const TOOL_COUNT = AUDIO_TOOLS.length;

/**
 * The toolkit — now the site's front door.
 *
 * This used to be one section partway down a marketing landing page, which
 * meant the thing people actually came for sat below a hero, an intro strip
 * and a scroll. It is the whole page now, so it opens with the heading and
 * carries an <h1> rather than an <h2>.
 *
 * The heading block is deliberately short. Every line of it is a line the
 * grid is pushed below, and the grid is the page — so the description is one
 * sentence and the display size is set to clear the fold, not to fill it.
 *
 * Tools are grouped under their category heading instead of being poured
 * into one flat nineteen-card grid. A flat grid forced the category onto
 * every single card to stay legible; a heading states it once for the block
 * beneath it.
 */
export function ToolsSection() {
  const [category, setCategory] = useState<"All" | ToolCategory>("All");
  const [query, setQuery] = useState("");

  /** Counts per tab, so a visitor can see how big each group is before
   *  clicking into it. Independent of the search term on purpose — a tab
   *  showing "0" because of an unrelated query is confusing. */
  const counts = useMemo(() => {
    const base: Record<string, number> = { All: TOOL_COUNT };

    for (const tool of AUDIO_TOOLS) {
      base[tool.category] = (base[tool.category] ?? 0) + 1;
    }

    return base;
  }, []);

  const filteredTools = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return AUDIO_TOOLS.filter((tool) => {
      const matchesCategory = category === "All" || tool.category === category;

      if (!normalizedQuery) return matchesCategory;

      const searchableText = [
        tool.name,
        tool.description,
        tool.category,
        ...(tool.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [category, query]);

  /** Surviving tools, in category order, with empty groups dropped. */
  const groups = useMemo(
    () =>
      TOOL_CATEGORIES.map((name) => ({
        name,
        tools: filteredTools.filter((tool) => tool.category === name),
      })).filter((group) => group.tools.length > 0),
    [filteredTools],
  );

  return (
    <section id="tools" className="relative scroll-mt-28 pb-20 pt-8 sm:pt-10 lg:pb-24">
      <div
        aria-hidden="true"
        className="aurora -left-32 -top-20 h-[24rem] w-[24rem] animate-aurora bg-amber/[0.14] dark:bg-amber/[0.09]"
      />
      <div
        aria-hidden="true"
        className="aurora -right-24 top-24 h-[18rem] w-[18rem] animate-aurora bg-iris/[0.10] dark:bg-iris/[0.09]"
        style={{ animationDelay: "-9s" }}
      />

      <div className="container-studio relative">
        {/* ============================================================== */}
        {/* HEADING                                                        */}
        {/* ============================================================== */}

        <div className="max-w-2xl">
          <span className="eyebrow">
            <span aria-hidden="true" className="h-px w-6 bg-amber" />
            {TOOL_COUNT} tools &middot; Audio, video &amp; utilities
          </span>

          <h1
            className="
              mt-3
              font-display
              text-[2.3rem]
              font-semibold
              leading-[0.98]
              tracking-tightest
              text-graphite
              dark:text-mist
              sm:text-[2.9rem]
              lg:text-[3.3rem]
            "
          >
            Every audio and video tool,{" "}
            <span className="text-gradient-brand">in one place.</span>
          </h1>

          <p className="body-lead mt-4 max-w-xl">
            {TOOL_COUNT} focused tools for audio and video, right in your
            browser. Nothing to install.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link
              href="/sign-up?next=/editor&new=1"
              className="group btn-brand h-11 px-6 text-[13px]"
            >
              <span>Open the full editor</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 ease-studio group-hover:translate-x-1"
                strokeWidth={2}
              />
            </Link>

            <span className="text-[12.5px] text-graphite-muted dark:text-mist-muted">
              Or choose a tool below — no account required.
            </span>
          </div>
        </div>

        {/* ============================================================== */}
        {/* FILTERS                                                        */}
        {/* ============================================================== */}

        <div className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center">
          <div
            role="tablist"
            aria-label="Tool categories"
            className="
              flex
              min-w-0
              items-center
              gap-1
              self-start
              overflow-x-auto
              rounded-full
              border
              border-paper-border
              bg-paper-soft/70
              p-1
              scrollbar-none
              dark:border-ink-border
              dark:bg-ink-soft/70
            "
          >
            {TABS.map((item) => {
              const active = category === item;

              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(item)}
                  className={`
                    relative
                    flex
                    shrink-0
                    items-center
                    gap-2
                    rounded-full
                    px-3.5
                    py-2
                    text-[13px]
                    font-medium
                    transition-all
                    duration-300
                    ease-studio
                    sm:px-4
                    ${
                      active
                        ? "bg-paper-surface text-graphite shadow-studio dark:bg-ink-surface dark:text-mist"
                        : "text-graphite-muted hover:text-graphite dark:text-mist-muted dark:hover:text-mist"
                    }
                  `}
                >
                  {item}

                  <span
                    className={`
                      font-mono
                      text-[10px]
                      tabular-nums
                      ${active ? "text-amber" : "text-graphite-faint dark:text-mist-faint"}
                    `}
                  >
                    {counts[item] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search */}
          <label className="relative w-full sm:ml-auto sm:max-w-[280px]">
            <span className="sr-only">Search tools</span>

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
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Search ${TOOL_COUNT} tools...`}
              className="field-input pl-11 pr-11"
            />

            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="
                  absolute
                  right-3
                  top-1/2
                  flex
                  h-7
                  w-7
                  -translate-y-1/2
                  items-center
                  justify-center
                  rounded-full
                  text-graphite-faint
                  transition-colors
                  hover:bg-paper-raised
                  hover:text-amber
                  dark:text-mist-faint
                  dark:hover:bg-ink-raised
                  dark:hover:text-amber
                "
              >
                <X className="h-3.5 w-3.5" strokeWidth={2.2} />
              </button>
            )}
          </label>
        </div>

        {/* ============================================================== */}
        {/* GROUPED GRID                                                   */}
        {/* ============================================================== */}

        {groups.length > 0 ? (
          <div key={`${category}-${query}`} className="mt-8 space-y-10">
            {groups.map((group) => (
              <div key={group.name}>
                <div className="flex items-center gap-3">
                  <h2 className="font-mono text-[10px] font-semibold uppercase tracking-widest2 text-graphite dark:text-mist">
                    {group.name}
                  </h2>

                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-paper-border dark:bg-ink-border"
                  />

                  <span className="font-mono text-[10px] tabular-nums text-graphite-faint dark:text-mist-faint">
                    {group.tools.length}
                  </span>
                </div>

                <div
                  className="
                    stagger
                    mt-4
                    grid
                    grid-cols-1
                    gap-3
                    sm:grid-cols-2
                    sm:gap-4
                    lg:grid-cols-3
                  "
                >
                  {group.tools.map((tool) => (
                    <ToolCard
                      key={tool.href}
                      tool={tool}
                      featured={tool.featured}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="
              mt-9
              rounded-2xl
              border
              border-dashed
              border-paper-border
              px-6
              py-14
              text-center
              dark:border-ink-border
            "
          >
            <p className="font-display text-lg font-semibold text-graphite dark:text-mist">
              No tools match &ldquo;{query}&rdquo;
            </p>

            <p className="mt-2 text-[13px] text-graphite-muted dark:text-mist-muted">
              Try a different term, or clear the filters to see all{" "}
              {TOOL_COUNT}.
            </p>

            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="group btn-quiet mt-6 h-10"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
