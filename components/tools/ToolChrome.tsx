import Link from "next/link";
import { ArrowLeft, LayoutGrid } from "lucide-react";

import { Logo } from "@/components/navbar/Logo";
import { ToolThemeToggle } from "./ToolThemeToggle";
import { getSessionUser } from "@/lib/firebase/session";

/**
 * Header bar for every tool page.
 *
 * Tool pages previously had no chrome at all beyond a bare "Back to all
 * tools" text link — no logo, no way to change theme, no route back into the
 * account. Someone landing on /audiotools/trimmer from a search result had no
 * indication of what site they were on. This is a slim, sticky bar that
 * supplies all three without competing with the tool itself.
 *
 * Tools are usable signed-out, so this serves two audiences from the same
 * route tree. A signed-in user came from the dashboard and should land back
 * on /dashboard/tools; an anonymous visitor came from the landing page and
 * should return to its tools section, since /dashboard/tools would only
 * bounce them through a sign-in redirect.
 */
export async function ToolChrome() {
  const user = await getSessionUser();
  const backHref = user ? "/dashboard/tools" : "/";

  return (
    <header
      className="
        sticky
        top-0
        z-40
        border-b
        border-paper-border/80
        bg-paper/85
        backdrop-blur-xl
        dark:border-ink-border/80
        dark:bg-ink/80
      "
    >
      <div className="container-studio flex h-16 items-center gap-3">
        <div className="shrink-0">
          <Logo />
        </div>

        <span
          aria-hidden="true"
          className="mx-1 hidden h-7 w-px bg-paper-border dark:bg-ink-border sm:block"
        />

        <Link
          href={backHref}
          className="
            group
            hidden
            items-center
            gap-2
            rounded-full
            px-3
            py-2
            text-[13px]
            font-medium
            text-graphite-muted
            transition-colors
            duration-200
            hover:bg-amber/10
            hover:text-amber
            dark:text-mist-muted
            dark:hover:text-amber
            sm:inline-flex
          "
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={1.9}
          />
          All tools
        </Link>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* Compact version of the back link for narrow screens */}
          <Link
            href={backHref}
            aria-label="All tools"
            className="
              flex
              h-10
              w-10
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
              sm:hidden
            "
          >
            <LayoutGrid className="h-[17px] w-[17px]" strokeWidth={1.8} />
          </Link>

          <ToolThemeToggle />

          <Link
            href={user ? "/dashboard" : "/sign-in"}
            className="
              hidden
              h-10
              items-center
              rounded-full
              border
              border-paper-border
              px-4
              text-[13px]
              font-medium
              text-graphite
              transition-all
              duration-300
              ease-studio
              hover:-translate-y-0.5
              hover:border-amber/45
              hover:text-amber
              active:translate-y-0
              dark:border-ink-border
              dark:text-mist
              dark:hover:text-amber
              sm:inline-flex
            "
          >
            {user ? "Dashboard" : "Sign in"}
          </Link>
        </div>
      </div>
    </header>
  );
}
