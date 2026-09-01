import type { Metadata } from "next";

import { Navbar } from "@/components/navbar/Navbar";
import { Pricing } from "@/components/pricing/Pricing";
import { Footer } from "@/components/Footer/Footer";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start free and upgrade when you need more runs and storage. Every plan includes the full toolkit.",
};

export default function PricingPage() {
  return (
    <>
      <Navbar />

      <main>
        <Pricing />
      </main>

      <Footer />
    </>
  );
}
