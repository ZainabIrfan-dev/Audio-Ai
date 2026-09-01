import Link from "next/link";
import { Instagram, Linkedin, Twitter, Youtube } from "lucide-react";

import { Logo } from "@/components/navbar/Logo";

/*
 * Every label here is the name the destination gives itself — the nav label
 * for a nav route, the page's own <title> otherwise. An earlier pass took
 * these from a reference design and ended up with "Contact Us" for a page
 * headed Support, and "Terms & Conditions" for one headed Terms of Service.
 * A link that renames its destination makes a visitor wonder whether they
 * landed in the right place.
 */
const EXPLORE_LINKS = [
  { label: "Tools", href: "/" },
  { label: "Pricing", href: "/pricing" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "About", href: "/about" },
];

const HELP_LINKS = [
  { label: "Support", href: "/support" },
  { label: "FAQ", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

const SOCIAL_LINKS = [
  { label: "Instagram", href: "#", icon: Instagram },
  { label: "Twitter", href: "#", icon: Twitter },
  { label: "YouTube", href: "#", icon: Youtube },
  { label: "LinkedIn", href: "#", icon: Linkedin },
];

function LinkColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest2 text-graphite dark:text-mist">
        {title}
      </p>

      <ul className="mt-5 flex flex-col gap-3.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="
                text-[13px]
                text-graphite-muted
                transition-colors
                duration-200
                hover:text-amber
                dark:text-mist-muted
                dark:hover:text-amber
              "
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Site footer.
 *
 * A contained card rather than a full-bleed band: it sits inside the page
 * gutter with the page background visible around all four corners, which is
 * what closes the page off — the previous full-width rule just ran to the
 * edges and stopped.
 *
 * Four blocks across the top — brand, MAIN, SUPPORT, SOCIALS — then a rule,
 * then the copyright on its own line.
 *
 * The card is `ink-soft` on dark and `paper-soft` on light. A single flat
 * near-black would be invisible against the light theme's own background,
 * so the surface tracks the theme while the layout stays identical.
 *
 * The newsletter form component is still in this folder and its
 * /api/newsletter route still works — it is unmounted, not deleted.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="container-studio pb-8 pt-16 sm:pt-20">
      <div
        className="
          rounded-3xl
          border
          border-paper-border
          bg-paper-soft
          px-6
          py-10
          dark:border-ink-border
          dark:bg-ink-soft
          sm:px-10
          sm:py-12
        "
      >
        {/* ============================================================== */}
        {/* BRAND + COLUMNS                                                */}
        {/* ============================================================== */}

        <div
          className="
            grid
            gap-10
            sm:grid-cols-2
            lg:grid-cols-[1.7fr_1fr_1.1fr_0.9fr]
            lg:gap-8
          "
        >
          {/* Brand ----------------------------------------------------- */}
          <div className="min-w-0">
            <Logo />

            {/* Echoes the page heading's plain register rather than the
                reference design's "let's create something extraordinary"
                voice, which appears nowhere else on the site. */}
            <p className="mt-4 max-w-[26ch] text-[13px] leading-6 text-graphite-muted dark:text-mist-muted">
              Focused audio and video tools that run in your browser.
            </p>
          </div>

          <LinkColumn title="Explore" links={EXPLORE_LINKS} />
          <LinkColumn title="Help" links={HELP_LINKS} />

          {/* Socials --------------------------------------------------- */}
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest2 text-graphite dark:text-mist">
              Socials
            </p>

            {/* Two by two, as a grid rather than a row — it keeps the block
                the same height as the link columns beside it. */}
            <ul className="mt-5 grid w-fit grid-cols-2 gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;

                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      aria-label={social.label}
                      className="
                        flex
                        h-10
                        w-10
                        items-center
                        justify-center
                        rounded-full
                        border
                        border-paper-border
                        bg-paper-surface
                        text-graphite-muted
                        transition-all
                        duration-200
                        ease-studio
                        hover:border-amber
                        hover:text-amber
                        dark:border-ink-border
                        dark:bg-ink-surface
                        dark:text-mist-muted
                        dark:hover:border-amber
                        dark:hover:text-amber
                      "
                    >
                      <Icon className="h-[16px] w-[16px]" strokeWidth={1.8} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* ============================================================== */}
        {/* BASELINE                                                       */}
        {/* ============================================================== */}

        <div className="mt-10 border-t border-paper-border pt-6 dark:border-ink-border sm:mt-12">
          <p className="text-[12px] text-graphite-faint dark:text-mist-faint">
            &copy; {year} Audio AI. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
