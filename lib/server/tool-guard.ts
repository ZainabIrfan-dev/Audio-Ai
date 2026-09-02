import "server-only";

import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/firebase/session";
import { ensureUserProfile } from "@/lib/firebase/firestore";
import { claimToolRun, type UsageStatus } from "./plan-limits";

/**
 * The gate every tool route passes through.
 *
 * Two jobs, in order: confirm there is a signed-in user, then claim one of
 * their runs for today. Both happen BEFORE any processing starts — checking
 * afterwards would mean the work was already done and paid for, which defeats
 * the point of a limit.
 *
 * A route returning a NextResponse from this has been refused and should
 * return it unchanged. Anything else carries the user and their remaining
 * allowance.
 */

export interface ToolAccess {
    uid: string;
    usage: UsageStatus;
}

/**
 * TEMPORARY LOCAL-ONLY BYPASS — remove once Firebase is configured.
 *
 * Firebase isn't set up in this environment yet, so guardToolRun() would
 * otherwise 401 on every request. This lets tool routes be tested locally
 * without touching real auth logic.
 *
 * Double-gated on purpose: NODE_ENV !== "production" AND an explicit flag,
 * so this can never fire in a real deployment even if the env var is left
 * set by accident. Next.js always sets NODE_ENV=production for `next build`
 * / `next start`, so this is inert outside `next dev`.
 */
const DEV_BYPASS_ENABLED =
    process.env.NODE_ENV !== "production" &&
    process.env.DEV_SKIP_AUTH === "true";

export async function guardToolRun(): Promise<NextResponse | ToolAccess> {
    if (DEV_BYPASS_ENABLED) {
        return {
            uid: "dev-local-user",
            usage: { used: 0, limit: 999, remaining: 999, plan: "free" },
        };
    }

    const user = await getSessionUser();

    if (!user) {
        return NextResponse.json(
            {
                error: "Sign in to use this tool.",
                code: "auth-required",
            },
            { status: 401 }
        );
    }

    // Reads the plan from Firestore rather than the session token: an upgrade
    // takes effect immediately instead of waiting for the cookie to be
    // reminted, which can be days.
    const profile = await ensureUserProfile(user);

    const claim = await claimToolRun(user.uid, profile.plan);

    if (!claim.allowed) {
        return NextResponse.json(
            {
                error: `You've used all ${claim.limit} of today's ${claim.plan} plan runs. The count resets at midnight UTC.`,
                code: "daily-limit-reached",
                used: claim.used,
                limit: claim.limit,
                plan: claim.plan,
            },
            { status: 429 }
        );
    }

    return { uid: user.uid, usage: claim };
}

/** Narrowing helper so routes can read as a straight early return. */
export function isRefused(
    result: NextResponse | ToolAccess
): result is NextResponse {
    return result instanceof NextResponse;
}