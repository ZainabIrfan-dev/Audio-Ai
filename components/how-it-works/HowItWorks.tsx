"use client";

import { motion, useReducedMotion } from "framer-motion";
import { AudioWaveform, Download, SlidersHorizontal, Upload } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Upload",
    description:
      "Drop in audio or video — MP3, WAV, M4A, FLAC, MP4, MOV and more.",
    icon: Upload,
  },
  {
    number: "02",
    title: "Choose",
    description:
      "Pick the tool for the job. Each one opens straight into its controls.",
    icon: SlidersHorizontal,
  },
  {
    number: "03",
    title: "Edit",
    description:
      "Set your range, format or level and preview the result before you commit.",
    icon: AudioWaveform,
  },
  {
    number: "04",
    title: "Export",
    description:
      "Download the finished file, or save it to your library for later.",
    icon: Download,
  },
];

export function HowItWorks() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative scroll-mt-28 py-16 sm:scroll-mt-32 sm:py-20 lg:py-24"
    >
      <div className="container-studio">
        {/* ============================================================== */}
        {/* HEADER                                                         */}
        {/* ============================================================== */}

        <div className="max-w-2xl">
          <span className="eyebrow">
            <span aria-hidden="true" className="h-px w-6 bg-amber" />
            How it works
          </span>

          <h1 id="how-it-works-heading" className="heading-lg mt-4">
            Four steps from raw file to finished export.
          </h1>

          <p className="body-lead mt-4">
            No project setup, no rendering queue, no timeline to learn. The
            whole flow is designed to be over in under a minute.
          </p>
        </div>

        {/* ============================================================== */}
        {/* STEPS                                                          */}
        {/* ============================================================== */}

        <div className="relative mt-12 sm:mt-14">
          {/* Connecting rail, desktop only */}
          <div
            aria-hidden="true"
            className="
              absolute
              left-0
              right-0
              top-[38px]
              hidden
              h-px
              bg-gradient-to-r
              from-transparent
              via-paper-border
              to-transparent
              dark:via-ink-border
              lg:block
            "
          />

          <ol className="relative grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {STEPS.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.li
                  key={step.number}
                  initial={reduceMotion ? undefined : { opacity: 0, y: 18 }}
                  whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="
                    group
                    relative
                    flex
                    min-w-0
                    flex-col
                    rounded-2xl
                    border
                    border-paper-border
                    bg-paper-surface
                    p-5
                    transition-all
                    duration-300
                    ease-studio
                    hover:-translate-y-1
                    hover:border-amber/40
                    hover:shadow-studio-lg
                    dark:border-ink-border
                    dark:bg-ink-surface
                  "
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="
                        flex
                        h-12
                        w-12
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        border
                        border-amber/25
                        bg-amber/10
                        text-amber
                        transition-all
                        duration-300
                        ease-studio
                        group-hover:bg-amber
                        group-hover:text-white
                        dark:group-hover:text-ink
                      "
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>

                    <span
                      aria-hidden="true"
                      className="
                        font-display
                        text-3xl
                        font-semibold
                        tracking-tight
                        text-graphite/10
                        transition-colors
                        duration-300
                        group-hover:text-amber/25
                        dark:text-mist/10
                      "
                    >
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold tracking-[-0.02em] text-graphite dark:text-mist">
                    {step.title}
                  </h3>

                  <p className="mt-2 text-[13px] leading-6 text-graphite-muted dark:text-mist-muted">
                    {step.description}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
