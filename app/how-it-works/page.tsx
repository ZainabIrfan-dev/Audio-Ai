import type { Metadata } from "next";

import { Navbar } from "@/components/navbar/Navbar";
import { HowItWorks } from "@/components/how-it-works/HowItWorks";
import { Footer } from "@/components/Footer/Footer";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Upload, choose a tool, edit and export — the four steps behind every job in Audio AI.",
};

export default function HowItWorksPage() {
  return (
    <>
      <Navbar />

      <main>
        <HowItWorks />
      </main>

      <Footer />
    </>
  );
}
