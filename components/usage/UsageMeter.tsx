"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

/**
 * How many tool runs are left today.
 *
 * Rendered from the tools layout so every tool shows it without each page
 * wiring it up — the same reason the save-to-library bar lives there.
 *
 * It refetches when the tab regains focus because a run started on one tool
 * changes the number on every other. Without that, a second tab keeps showing
 * the count from whenever it was opened and the limit appears to arrive out of
 * nowhere.
 */

export interface UsageSnapshot {
    used: number;
    limit: number;
    remaining: number;
    plan: "free" | "pro" | "business";
    /** False for anonymous callers, who have no usage to report. */
    signedIn?: boolean;
}

const PLAN_LABEL: Record<UsageSnapshot["plan"], string> = {
    free: "Free",
    pro: "Pro",
    business: "Business",
};

export function useUsage(): {
    usage: UsageSnapshot | null;
    refresh: () => void;
} {
    const [usage, setUsage] = useState<UsageSnapshot | null>(null);

    const load = useCallback(async () => {
        try {
            const response = await fetch("/api/account/usage", {
                cache: "no-store",
            });

            if (!response.ok) {
                setUsage(null);
                return;
            }

            setUsage((await response.json()) as UsageSnapshot);
        } catch {
            setUsage(null);
        }
    }, []);

    useEffect(() => {
        void load();
    }, [load]);

    useEffect(() => {
        const refetch = () => {
            if (document.visibilityState === "visible") void load();
        };

        window.addEventListener("focus", refetch);
        document.addEventListener("visibilitychange", refetch);

        return () => {
            window.removeEventListener("focus", refetch);
            document.removeEventListener("visibilitychange", refetch);
        };
    }, [load]);

    return { usage, refresh: load };
}

export function UsageMeter() {
    const { usage } = useUsage();

    // Nothing to say until the number is known, and nothing at all for a
    // visitor who is not signed in — there is no allowance to report.
    if (!usage || usage.signedIn === false) return null;

    const exhausted = usage.remaining === 0;

    // Quiet until it matters. A bar counting down from 100 is noise on a
    // Business plan; what a user needs is a warning when they are nearly out.
    const low = usage.remaining <= Math.max(2, Math.ceil(usage.limit * 0.2));

    if (!exhausted && !low) return null;

    const usedFraction =
        usage.limit > 0 ? Math.min(1, usage.used / usage.limit) : 1;

    return (
        <div className="container-studio relative pt-5">
            <div
                role="status"
                className={`
                    relative
                    flex
                    flex-wrap
                    items-center
                    gap-x-3
                    gap-y-2
                    overflow-hidden
                    rounded-2xl
                    border
                    px-4
                    py-3
                    text-[13px]
                    shadow-studio
                    ${
                        exhausted
                            ? "border-coral/40 bg-coral/[0.07]"
                            : "border-amber/40 bg-amber/[0.07]"
                    }
                `}
            >
                {/*
                 * A thin consumption bar along the bottom edge. The old
                 * version stated the remaining count in words only, which is
                 * harder to read at a glance than a line that is nearly full.
                 */}
                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-paper-border/60 dark:bg-ink-border/60"
                >
                    <span
                        className={`block h-full transition-[width] duration-500 ease-studio ${
                            exhausted ? "bg-coral" : "bg-amber"
                        }`}
                        style={{ width: `${usedFraction * 100}%` }}
                    />
                </span>

                <span
                    className={`
                        flex
                        h-8
                        w-8
                        shrink-0
                        items-center
                        justify-center
                        rounded-lg
                        ${exhausted ? "bg-coral/12 text-coral" : "bg-amber/12 text-amber"}
                    `}
                >
                    <Zap className="h-4 w-4" strokeWidth={1.9} />
                </span>

                <span className="font-medium text-graphite dark:text-mist">
                    {exhausted
                        ? `You've used all ${usage.limit} runs on your ${PLAN_LABEL[usage.plan]} plan today.`
                        : `${usage.remaining} of ${usage.limit} runs left today.`}
                </span>

                <span className="text-graphite-muted dark:text-mist-muted">
                    Resets at midnight UTC.
                </span>

                {usage.plan !== "business" && (
                    <Link
                        href="/pricing"
                        className="
                            ml-auto
                            inline-flex
                            shrink-0
                            items-center
                            gap-1
                            font-semibold
                            text-amber
                            underline-offset-4
                            transition-colors
                            hover:underline
                        "
                    >
                        See plans
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
                    </Link>
                )}
            </div>
        </div>
    );
}
