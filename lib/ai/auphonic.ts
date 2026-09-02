// lib/ai/auphonic.ts
//
// Thin client for the Auphonic production API. Uploads a file, kicks off
// an AI-mastering production with a chosen set of algorithms, polls until
// it finishes, and downloads the resulting MP3.
//
// Docs: https://auphonic.com/api-docs/rest.html

import { MediaError } from "@/lib/server/media";

const API_BASE = "https://auphonic.com/api";

const POLL_INTERVAL_MS = 3_000;
const MAX_POLL_MS = 4 * 60 * 1000; // 4 minutes — route's own maxDuration is 300s

function authHeaders(): HeadersInit {
    const key = process.env.AUPHONIC_API_KEY?.trim();
    if (!key) {
        // route.ts already checks this before calling in, but guard here too
        // in case enhanceAudio is ever called from somewhere else.
        throw new MediaError(
            "The AI Audio Enhancer isn't configured yet. Set the AUPHONIC_API_KEY environment variable and redeploy.",
            501
        );
    }
    return { Authorization: `Bearer ${key}` };
}

async function assertOk(response: Response, action: string): Promise<void> {
    if (response.ok) return;

    let detail = "";
    try {
        const body = await response.json();
        detail = body?.error_message || body?.message || "";
    } catch {
        // response body wasn't JSON — ignore and fall back to status text
    }

    throw new MediaError(
        `Couldn't ${action}${detail ? `: ${detail}` : ""} (status ${response.status}).`,
        response.status >= 500 ? 502 : 400
    );
}

/* ===================================================== */
/* ALGORITHM SELECTION                                    */
/* ===================================================== */

export interface EnhanceOptions {
    noiseReduction: boolean;
    voiceClarity: boolean;
    echoReduction: boolean;
    humReduction: boolean;
}

/**
 * Maps the four UI toggles onto Auphonic's *real* "algorithms" production
 * parameters. Leveler + loudness normalization stay on unconditionally —
 * they're what makes the "AI enhanced" result actually sound mastered
 * rather than just cleaned up.
 *
 * IMPORTANT: Auphonic's AI voice restoration ("speech isolation") is not
 * an independent flag — it's one of the possible *methods* for the
 * `denoise` algorithm (`denoisemethod: "speech_isolation"`). A previous
 * version of this function sent a standalone `speechisolation: true/false`
 * key, which isn't a real Auphonic parameter — their API silently ignores
 * unknown keys rather than erroring, so the "Voice Clarity" toggle never
 * actually changed anything about the processing that ran.
 *
 * Likewise `crossgate` is a MULTITRACK-only per-track parameter (it
 * reduces bleed between multiple simultaneous mic tracks) — meaningless
 * for the single uploaded file we always send, and was also silently
 * ignored. The real singletrack equivalent of "tighten up roomy/echoey
 * recordings" is `deverbamount`, which (like debreath) requires a
 * non-"classic" denoisemethod to have any effect.
 *
 * https://auphonic.com/help/api/details.html
 */
function buildAlgorithms(options: EnhanceOptions): Record<string, boolean | number | string> {
    const wantsDenoise = options.noiseReduction || options.voiceClarity || options.echoReduction;

    // Pick the strongest denoise method actually needed: speech_isolation
    // (Auphonic's AI voice-restoration model) if Voice Clarity is on,
    // otherwise "dynamic" if de-reverb is needed (deverbamount requires a
    // non-classic method), otherwise the classic default.
    let denoisemethod: "classic" | "dynamic" | "speech_isolation" = "classic";
    if (options.voiceClarity) {
        denoisemethod = "speech_isolation";
    } else if (options.echoReduction) {
        denoisemethod = "dynamic";
    }

    return {
        leveler: true,
        normloudness: true,

        denoise: wantsDenoise,
        denoisemethod,
        denoiseamount: wantsDenoise ? 0 : -1, // 0 = auto/full strength, -1 = off

        // De-reverb: only takes effect with a non-"classic" denoisemethod,
        // which is guaranteed above whenever echoReduction is on.
        deverbamount: options.echoReduction ? 12 : -1,

        // Mains hum removal (0 = auto-detect 50/60 Hz) plus a high-pass
        // filter pass for low rumble/wind — both driven by the single
        // "Hum / Wind Reduction" toggle in the UI.
        dehum: 0,
        dehumamount: options.humReduction ? 0 : -1,
        filtering: options.humReduction,
        filtermethod: options.humReduction ? "hipfilter" : "off",
    };
}

/* ===================================================== */
/* STATS SHAPE (subset of Auphonic's response we use)     */
/* ===================================================== */

interface LevelStats {
    loudness?: number[];
    noise_level?: number[];
    snr?: number[];
}

export interface AuphonicStats {
    input: LevelStats;
    output: LevelStats;
}

interface AuphonicOutputFile {
    format: string;
    download_url: string;
}

interface AuphonicProductionDetails {
    uuid: string;
    status: number;
    status_string?: string;
    output_files: AuphonicOutputFile[];
    statistics?: {
        levels?: AuphonicStats;
    };
    error_status?: string;
}

// Auphonic status codes that mean "still working" vs "done" vs "failed".
// https://auphonic.com/api-docs/rest.html#production-status
const STATUS_DONE = 3;
const STATUS_ERROR = 2;
const STATUS_INCOMPLETE = 9;

/* ===================================================== */
/* API STEPS                                              */
/* ===================================================== */

async function createProduction(
    filename: string,
    algorithms: Record<string, boolean | number | string>
): Promise<string> {
    const response = await fetch(`${API_BASE}/productions.json`, {
        method: "POST",
        headers: {
            ...authHeaders(),
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            title: filename,
            algorithms,
            output_files: [{ format: "mp3", bitrate: "192" }],
        }),
    });

    await assertOk(response, "start AI enhancement");

    const data = await response.json();
    const uuid = data?.data?.uuid;

    if (!uuid) {
        throw new MediaError("AI enhancement service did not return a production ID.", 502);
    }

    return uuid as string;
}

async function uploadInput(
    uuid: string,
    buffer: Buffer,
    filename: string,
    contentType: string
): Promise<void> {
    const form = new FormData();
    const fileBytes = new Uint8Array(buffer);
    form.append("input_file", new Blob([fileBytes], { type: contentType }), filename);

    const response = await fetch(`${API_BASE}/production/${uuid}/upload.json`, {
        method: "POST",
        headers: authHeaders(),
        body: form,
    });

    await assertOk(response, "upload audio for AI enhancement");
}

async function startProduction(uuid: string): Promise<void> {
    const response = await fetch(`${API_BASE}/production/${uuid}/start.json`, {
        method: "POST",
        headers: authHeaders(),
    });

    await assertOk(response, "start AI enhancement");
}

async function getProduction(uuid: string): Promise<AuphonicProductionDetails> {
    const response = await fetch(`${API_BASE}/production/${uuid}.json`, {
        headers: authHeaders(),
    });

    await assertOk(response, "check AI enhancement status");

    const data = await response.json();
    return data.data as AuphonicProductionDetails;
}

async function waitForCompletion(uuid: string): Promise<AuphonicProductionDetails> {
    const deadline = Date.now() + MAX_POLL_MS;

    while (Date.now() < deadline) {
        const details = await getProduction(uuid);

        if (details.status === STATUS_DONE) {
            return details;
        }

        if (details.status === STATUS_ERROR || details.status === STATUS_INCOMPLETE) {
            throw new MediaError(
                `AI enhancement failed${details.error_status ? `: ${details.error_status}` : "."}`,
                502
            );
        }

        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }

    throw new MediaError(
        "AI enhancement is taking longer than expected. Please try again with a shorter file.",
        504
    );
}

async function downloadOutput(url: string): Promise<Buffer> {
    // Auphonic's download endpoint does NOT accept API-key auth via the
    // Authorization header (unlike every other endpoint in this file) —
    // it needs the key as a `bearer_token` query param instead. Sending
    // it as a header here was silently failing: the request would
    // redirect / fall through to an unauthenticated response, which
    // isn't an empty buffer (so the route's empty-buffer guard never
    // fires) but also isn't valid MP3 audio.
    // https://auphonic.com/help/api/query.html#download-result-media-files
    const key = process.env.AUPHONIC_API_KEY?.trim();
    if (!key) {
        throw new MediaError(
            "The AI Audio Enhancer isn't configured yet. Set the AUPHONIC_API_KEY environment variable and redeploy.",
            501
        );
    }

    const authedUrl = new URL(url);
    authedUrl.searchParams.set("bearer_token", key);

    const response = await fetch(authedUrl.toString());
    await assertOk(response, "download the enhanced audio");

    const contentType = response.headers.get("content-type") ?? "";
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // assertOk only catches non-2xx responses. It's possible to get a 200
    // back that ISN'T the mp3 — e.g. if `bearer_token` gets dropped on a
    // redirect hop, or Auphonic serves an HTML/JSON error page with a 200
    // status. Previously that buffer was returned as-is and the route
    // labeled it "audio/mpeg" no matter what, so the browser would silently
    // receive a non-empty file that isn't actually playable audio (shows
    // 00:00 duration, no sound). Verify it's really MP3 data before
    // trusting it, and fail loudly with the real payload if not.
    if (!isLikelyMp3(buffer) || !contentType.toLowerCase().includes("audio")) {
        const preview = buffer
            .subarray(0, 300)
            .toString("utf8")
            .replace(/\s+/g, " ")
            .trim();
        throw new MediaError(
            `AI enhancement service returned an unexpected response instead of audio (content-type "${
                contentType || "unknown"
            }").${preview ? ` Response started with: ${preview.slice(0, 200)}` : ""}`,
            502
        );
    }

    return buffer;
}

// Cheap sniff for real MP3 data: either an ID3v2 tag header or a valid
// MPEG frame sync (11 set bits) at the start of the file. Good enough to
// tell "this is audio" apart from an HTML/JSON error page.
function isLikelyMp3(buffer: Buffer): boolean {
    if (buffer.length < 4) return false;
    const b0 = buffer[0] ?? 0;
    const b1 = buffer[1] ?? 0;
    const b2 = buffer[2] ?? 0;
    if (b0 === 0x49 && b1 === 0x44 && b2 === 0x33) return true; // "ID3"
    if (b0 === 0xff && (b1 & 0xe0) === 0xe0) return true; // frame sync
    return false;
}

/* ===================================================== */
/* PUBLIC ENTRY POINT                                     */
/* ===================================================== */

export interface EnhanceResult {
    buffer: Buffer;
    stats: AuphonicStats | null;
}

export async function enhanceAudio(params: {
    buffer: Buffer;
    filename: string;
    contentType: string;
    options: EnhanceOptions;
}): Promise<EnhanceResult> {
    const algorithms = buildAlgorithms(params.options);

    const uuid = await createProduction(params.filename, algorithms);
    await uploadInput(uuid, params.buffer, params.filename, params.contentType);
    await startProduction(uuid);

    const details = await waitForCompletion(uuid);

    const output = details.output_files.find((file) => file.format === "mp3");

    if (!output) {
        throw new MediaError(
            "AI enhancement finished but produced no audio file. Please try again.",
            500
        );
    }

    const buffer = await downloadOutput(output.download_url);

    const levels = details.statistics?.levels;
    const stats: AuphonicStats | null =
        levels?.input && levels?.output
            ? { input: levels.input, output: levels.output }
            : null;

    return { buffer, stats };
}