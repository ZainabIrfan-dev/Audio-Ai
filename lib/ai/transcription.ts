// lib/ai/transcription.ts
//
// Thin client for OpenAI's audio transcription API. Sends a (short,
// pre-compressed) audio file and gets back timestamped segments plus the
// detected language — the building blocks the Subtitle Generator turns into
// SRT/VTT.
//
// Docs: https://platform.openai.com/docs/api-reference/audio/createTranscription

import { MediaError } from "@/lib/server/media";

const API_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

// whisper-1 is the only OpenAI transcription model that returns
// segment-level start/end timestamps (via response_format=verbose_json).
// The newer gpt-4o-transcribe family is more accurate on some accents but
// only returns flat text today, which is useless for building subtitles.
const MODEL ="whisper-large-v3-turbo";

function authHeaders(): HeadersInit {
    const key = process.env.OPENAI_API_KEY?.trim();

    if (!key) {
        // route.ts already checks this before calling in, but guard here too
        // in case transcribeAudio() is ever called from somewhere else.
        throw new MediaError(
            "The AI Subtitle Generator isn't configured yet. Set the OPENAI_API_KEY environment variable and redeploy.",
            501
        );
    }

    return { Authorization: `Bearer ${key}` };
}

export interface TranscriptSegment {
    id: string;
    start: number; // seconds
    end: number; // seconds
    text: string;
}

export interface TranscriptionResult {
    language: string;
    durationSeconds: number;
    segments: TranscriptSegment[];
}

interface WhisperSegment {
    id: number;
    start: number;
    end: number;
    text: string;
}

interface WhisperVerboseResponse {
    language?: string;
    duration?: number;
    segments?: WhisperSegment[];
    text?: string;
}

/**
 * Transcribes a single audio buffer into timestamped segments.
 *
 * `language` is an optional ISO-639-1 hint ("en", "es", ...). Omit it or
 * pass "auto" to let Whisper detect the language itself — a wrong hint
 * hurts accuracy more than no hint at all, so the route only forwards it
 * when the user picked something specific.
 */
export async function transcribeAudio(params: {
    buffer: Buffer;
    filename: string;
    contentType: string;
    language?: string;
}): Promise<TranscriptionResult> {
    const form = new FormData();
    const fileBytes = new Uint8Array(params.buffer);

    form.append("file", new Blob([fileBytes], { type: params.contentType }), params.filename);
    form.append("model", MODEL);
    form.append("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "segment");

    if (params.language && params.language !== "auto") {
        form.append("language", params.language);
    }

    const response = await fetch(API_URL, {
        method: "POST",
        headers: authHeaders(),
        body: form,
    });

    if (!response.ok) {
        let detail = "";

        try {
            const body = await response.json();
            detail = body?.error?.message || "";
        } catch {
            // response body wasn't JSON — ignore and fall back to status text
        }

        throw new MediaError(
            `Couldn't transcribe that file${detail ? `: ${detail}` : ""} (status ${response.status}).`,
            response.status >= 500 ? 502 : 400
        );
    }

    const data = (await response.json()) as WhisperVerboseResponse;
    const rawSegments = data.segments ?? [];

    // Whisper can return an empty segment list for very short or unusual
    // audio while still returning flat text — fall back to a single segment
    // spanning the whole clip so the user gets something to edit instead of
    // a silently empty tool.
    const segments: TranscriptSegment[] =
        rawSegments.length > 0
            ? rawSegments.map((segment) => ({
                  id: String(segment.id),
                  start: segment.start,
                  end: segment.end,
                  text: segment.text.trim(),
              }))
            : data.text?.trim()
            ? [{ id: "0", start: 0, end: data.duration ?? 0, text: data.text.trim() }]
            : [];

    if (segments.length === 0) {
        throw new MediaError(
            "Couldn't detect any speech in that file. Try a clearer recording.",
            422
        );
    }

    return {
        language: data.language ?? "unknown",
        durationSeconds: data.duration ?? 0,
        segments,
    };
}