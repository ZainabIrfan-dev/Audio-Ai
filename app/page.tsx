import type { Metadata } from "next";

import { Navbar } from "@/components/navbar/Navbar";
import { ToolsSection } from "@/components/tools/ToolsSection";
import { Footer } from "@/components/Footer/Footer";

export const metadata: Metadata = {
  title: "Audio & video tools",
  description:
    "Nineteen focused browser tools for audio and video — trim, split, merge, convert, clean up and inspect files. No installs, no timeline to learn.",
};

/**
 * The front door.
 *
 * This was a marketing landing page: hero, intro strip, toolkit, how it
 * works, pricing, FAQ. A visitor arriving to trim a file had to scroll past
 * four sections of pitch to reach the one thing they came for, and the
 * toolkit's own link was an in-page anchor to itself.
 *
 * The toolkit is the page now. The three marketing sections still exist —
 * they moved to /how-it-works, /pricing and /faq, and the nav points there.
 */
export default function HomePage() {
  return (
    <>
      <Navbar />

      <main>
        <ToolsSection />
      </main>

      <Footer />
    </>
  );
}
