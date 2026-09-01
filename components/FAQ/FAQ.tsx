"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { LifeBuoy, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    question: "What can I do with Audio AI?",
    answer:
      "Trim, split, merge, convert and clean up audio and video directly in your browser — plus utilities like a ringtone maker, waveform viewer and file inspector.",
  },
  {
    question: "Do I need to install anything?",
    answer:
      "No. Audio AI runs in the browser. There is nothing to download, and nothing to keep updated.",
  },
  {
    question: "Which audio and video formats are supported?",
    answer:
      "The common ones: MP3, WAV, M4A, OGG, AAC, FLAC and WEBM for audio, and MP4, MOV and WEBM for video. More formats are added over time.",
  },
  {
    question: "Are my files private?",
    answer:
      "Yes. Files are processed for your request and are not shared with anyone else. Anything you choose to keep lives in your own library, visible only to your account.",
  },
  {
    question: "Can I use Audio AI on my phone?",
    answer:
      "Yes. Every tool is built to work on modern mobile browsers as well as on desktop.",
  },
  {
    question: "Do I need an account to use the tools?",
    answer:
      "Yes. A free account takes a moment and gives you 10 tool runs a day, plus a library to keep what you make. Pro raises that to 25 a day and Business to 100.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = React.useState<number | null>(0);

  const toggleItem = (index: number) =>
    setOpenIndex((current) => (current === index ? null : index));

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative scroll-mt-28 py-16 sm:scroll-mt-32 sm:py-20 lg:py-24"
    >
      <div className="container-studio">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          {/* ============================================================ */}
          {/* HEADER + SUPPORT CARD                                        */}
          {/* ============================================================ */}

          <div className="lg:sticky lg:top-28 lg:self-start">
            <span className="eyebrow">
              <span aria-hidden="true" className="h-px w-6 bg-amber" />
              FAQ
            </span>

            <h1 id="faq-heading" className="heading-lg mt-4">
              Questions, answered.
            </h1>

            <p className="body-lead mt-4">
              The things people ask most often before they start.
            </p>

            <div className="surface-card mt-8 flex items-start gap-3.5 p-5">
              <span className="icon-tile h-10 w-10 border-teal/25 bg-teal/10 text-teal">
                <LifeBuoy className="h-[18px] w-[18px]" strokeWidth={1.8} />
              </span>

              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-graphite dark:text-mist">
                  Still stuck?
                </p>

                <p className="mt-1 text-[12.5px] leading-5 text-graphite-muted dark:text-mist-muted">
                  Send us the details and we&apos;ll take a look.
                </p>

                <Link
                  href="/support"
                  className="
                    mt-3
                    inline-flex
                    items-center
                    gap-1.5
                    text-[12.5px]
                    font-semibold
                    text-amber
                    underline-offset-4
                    transition-colors
                    hover:underline
                  "
                >
                  Contact support
                </Link>
              </div>
            </div>
          </div>

          {/* ============================================================ */}
          {/* ACCORDION                                                    */}
          {/* ============================================================ */}

          <div className="min-w-0">
            <ul className="flex flex-col gap-2.5">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openIndex === index;
                const panelId = `faq-panel-${index}`;
                const buttonId = `faq-button-${index}`;

                return (
                  <li
                    key={item.question}
                    className={cn(
                      `
                        overflow-hidden
                        rounded-2xl
                        border
                        transition-colors
                        duration-300
                      `,
                      isOpen
                        ? "border-amber/40 bg-paper-surface shadow-studio dark:bg-ink-surface"
                        : "border-paper-border bg-paper-surface/60 hover:border-amber/25 dark:border-ink-border dark:bg-ink-surface/50",
                    )}
                  >
                    <h3>
                      <button
                        type="button"
                        id={buttonId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggleItem(index)}
                        className="
                          flex
                          w-full
                          items-center
                          justify-between
                          gap-4
                          px-5
                          py-4
                          text-left
                          sm:px-6
                          sm:py-5
                        "
                      >
                        <span className="min-w-0 font-display text-[14.5px] font-semibold tracking-[-0.01em] text-graphite dark:text-mist sm:text-[15.5px]">
                          {item.question}
                        </span>

                        <span
                          aria-hidden="true"
                          className={cn(
                            `
                              flex
                              h-8
                              w-8
                              shrink-0
                              items-center
                              justify-center
                              rounded-full
                              border
                              transition-all
                              duration-300
                              ease-studio
                            `,
                            isOpen
                              ? "rotate-45 border-amber/40 bg-amber/12 text-amber"
                              : "border-paper-border text-graphite-faint dark:border-ink-border dark:text-mist-faint",
                          )}
                        >
                          <Plus className="h-4 w-4" strokeWidth={2} />
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={buttonId}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.32,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-5 text-[13.5px] leading-6 text-graphite-muted dark:text-mist-muted sm:px-6 sm:pb-6">
                            {item.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
