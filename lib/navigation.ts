export interface NavLink {
  label: string;
  href: string;
}

/**
 * Primary navigation.
 *
 * These were hash targets on the marketing landing page ("/#pricing"). That
 * page is gone — "/" is the toolkit itself and each marketing section has
 * its own route — so every link is a real path now. Anything that resolved
 * an active link by watching sections scroll past can just compare the
 * pathname instead.
 *
 * "Home" and "Tools" would point at the same place now, so there is one
 * entry rather than two that look like different destinations.
 */
export const NAV_LINKS: NavLink[] = [
  { label: "Tools", href: "/" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
];
