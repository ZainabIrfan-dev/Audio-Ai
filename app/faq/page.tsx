import type { Metadata } from "next";

import { Navbar } from "@/components/navbar/Navbar";
import { FAQ } from "@/components/FAQ/FAQ";
import { Footer } from "@/components/Footer/Footer";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Answers on formats, file privacy, account limits and what Audio AI can do.",
};

export default function FaqPage() {
  return (
    <>
      <Navbar />

      <main>
        <FAQ />
      </main>

      <Footer />
    </>
  );
}
