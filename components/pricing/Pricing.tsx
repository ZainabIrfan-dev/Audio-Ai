"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Crown, Sparkles, Zap } from "lucide-react";

/*
 * The run limits here mirror Firebase Remote Config, which is where they are
 * actually enforced. If the numbers change in the console this copy has to
 * follow — a plan advertising a limit it does not have is worse than not
 * naming one at all.
 */
const PLANS = [
  {
    name: "Free",
    label: "For getting started",
    price: "$0",
    period: "forever",
    icon: Sparkles,
    description: "Essential tools for simple projects.",
    features: [
      "10 tool runs per day",
      "2 GB storage",
      "Basic audio & video tools",
      "Standard export formats",
      "Essential file processing",
    ],
    button: "Start free",
    // The editor requires an account, so this would bounce through sign-up
    // anyway — better to say so than to look like a redirect.
    href: "/sign-up",
  },
  {
    name: "Pro",
    label: "For regular creators",
    price: "$9",
    period: "/ month",
    icon: Zap,
    description: "More power for regular workflows.",
    features: [
      "25 tool runs per day",
      "5 GB storage",
      "Everything in Free",
      "All audio & video tools",
      "Higher file limits",
      "Faster processing",
      "Premium exports",
    ],
    button: "Go Pro",
    href: "/sign-up",
    popular: true,
  },
  {
    name: "Business",
    label: "For heavy workflows",
    price: "$19",
    period: "/ month",
    icon: Crown,
    description: "Built for demanding media work.",
    features: [
      "100 tool runs per day",
      "20 GB storage",
      "Everything in Pro",
      "Maximum file limits",
      "Priority processing",
      "Advanced workflows",
      "Priority support",
    ],
    button: "Choose Business",
    href: "/sign-up",
  },
];

export function Pricing() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="relative scroll-mt-28 py-16 sm:scroll-mt-32 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="aurora left-1/2 top-24 h-[24rem] w-[42rem] -translate-x-1/2 bg-amber/[0.07]"
      />

      <div className="container-studio relative">
        {/* ============================================================== */}
        {/* HEADER                                                         */}
        {/* ============================================================== */}

        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow justify-center">
            <span aria-hidden="true" className="h-px w-6 bg-amber" />
            Pricing
            <span aria-hidden="true" className="h-px w-6 bg-amber" />
          </span>

          <h1 id="pricing-heading" className="heading-lg mt-4">
            Start free. Scale when you need to.
          </h1>

          <p className="body-lead mx-auto mt-4">
            Every plan includes the full toolkit. What changes is how much you
            can put through it each day.
          </p>
        </div>

        {/* ============================================================== */}
        {/* PLANS                                                          */}
        {/* ============================================================== */}

        <div className="mt-12 grid gap-4 sm:mt-14 lg:grid-cols-3 lg:gap-5">
          {PLANS.map((plan, index) => {
            const Icon = plan.icon;
            const isPopular = Boolean(plan.popular);

            return (
              <motion.div
                key={plan.name}
                initial={reduceMotion ? undefined : { opacity: 0, y: 22 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.09,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`
                  relative
                  flex
                  min-w-0
                  flex-col
                  rounded-3xl
                  border
                  p-6
                  transition-all
                  duration-300
                  ease-studio
                  sm:p-7
                  ${
                    isPopular
                      ? `
                        border-amber/45
                        bg-paper-surface
                        shadow-studio-xl
                        dark:bg-ink-surface
                        lg:-translate-y-3
                      `
                      : `
                        border-paper-border
                        bg-paper-surface/70
                        shadow-studio
                        hover:-translate-y-1
                        hover:border-amber/30
                        dark:border-ink-border
                        dark:bg-ink-surface/70
                      `
                  }
                `}
              >
                {isPopular && (
                  <>
                    <span
                      aria-hidden="true"
                      className="
                        pointer-events-none
                        absolute
                        inset-x-12
                        top-0
                        h-px
                        bg-gradient-to-r
                        from-transparent
                        via-amber
                        to-transparent
                      "
                    />

                    <span
                      className="
                        absolute
                        -top-3
                        left-1/2
                        -translate-x-1/2
                        rounded-full
                        bg-amber
                        px-3.5
                        py-1
                        font-mono
                        text-[9px]
                        font-semibold
                        uppercase
                        tracking-[0.16em]
                        text-white
                        shadow-glow-sm
                        dark:text-ink
                      "
                    >
                      Most popular
                    </span>
                  </>
                )}

                {/* Head */}
                <div className="flex items-center gap-3">
                  <span
                    className={`
                      flex
                      h-11
                      w-11
                      shrink-0
                      items-center
                      justify-center
                      rounded-xl
                      border
                      ${
                        isPopular
                          ? "border-amber/30 bg-amber/12 text-amber"
                          : "border-paper-border bg-paper-soft text-graphite-muted dark:border-ink-border dark:bg-ink-soft dark:text-mist-muted"
                      }
                    `}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>

                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-graphite dark:text-mist">
                      {plan.name}
                    </h3>
                    <p className="truncate text-[11.5px] text-graphite-muted dark:text-mist-muted">
                      {plan.label}
                    </p>
                  </div>
                </div>

                {/* Price */}
                <div className="mt-6 flex items-baseline gap-1.5">
                  <span className="font-display text-[2.75rem] font-semibold leading-none tracking-tightest text-graphite dark:text-mist">
                    {plan.price}
                  </span>
                  <span className="font-mono text-[11px] text-graphite-faint dark:text-mist-faint">
                    {plan.period}
                  </span>
                </div>

                <p className="mt-3 text-[13px] leading-6 text-graphite-muted dark:text-mist-muted">
                  {plan.description}
                </p>

                {/* CTA */}
                <Link
                  href={plan.href}
                  className={
                    isPopular
                      ? "group btn-brand mt-6 h-12 w-full text-sm"
                      : "group btn-quiet mt-6 h-12 w-full text-sm"
                  }
                >
                  {plan.button}
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 ease-studio group-hover:translate-x-0.5"
                    strokeWidth={2}
                  />
                </Link>

                {/* Features */}
                <div className="mt-7 border-t border-paper-border pt-6 dark:border-ink-border">
                  <p className="mb-4 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-graphite-faint dark:text-mist-faint">
                    What&apos;s included
                  </p>

                  <ul className="flex flex-col gap-3">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-[13px] leading-5 text-graphite dark:text-mist"
                      >
                        <span
                          className={`
                            mt-0.5
                            flex
                            h-4
                            w-4
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            ${
                              isPopular
                                ? "bg-amber/15 text-amber"
                                : "bg-teal/12 text-teal"
                            }
                          `}
                        >
                          <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
                        </span>

                        <span className="min-w-0">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>

        <p className="mt-8 text-center text-[12px] text-graphite-faint dark:text-mist-faint">
          Daily run allowances reset at midnight UTC. Cancel any time.
        </p>
      </div>
    </section>
  );
}
