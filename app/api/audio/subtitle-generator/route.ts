// app/api/audio/subtitle-generator/route.ts
import { NextRequest, NextResponse } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import {
    AUDIO_EXTENSIONS,
    VIDEO_EXTENSIONS,
    MAX_VIDEO_BYTES,
    MediaError,
    cleanupTempDir,
    createTempDir,
    errorResponse,
    runFFmpeg,
    validateUpload,
    writeUpload,
} from "@/lib/server/media";
import { transcribeAudio } from "@/lib/ai/transcription";
import { recordUsage } from "@/lib/server/usage";
import { guardToolRun, isRefused } from "@/lib/server/tool-guard";

export const runtime = "nodejs";
export const maxDuration = 300;

const SUBTITLE_EXTENSIONS = [...AUDIO_EXTENSIONS, ...VIDEO_EXTENSIONS];

// Whisper's hard ceiling on upload size. This matters even though uploads
// here are allowed up to MAX_VIDEO_BYTES: a two-hour lecture video is 500 MB
// of picture the model never looks at, so the audio track is always
// transcoded down to a small mono MP3 before it's sent, and this is the
// size that transcoded track has to clear.
const MAX_TRANSCRIBE_BYTES = 25 * 1024 * 1024;

// Kept in sync with the <select> in the subtitle generator page. "auto"
// means "don't send a language hint" — see transcription.ts.
const LANGUAGE_CODES = [
    "auto",
    "en",
    "es",
    "fr",
    "de",
    "it",
    "pt",
    "nl",
    "ru",
    "ja",
    "ko",
    "zh",
    "ar",
    "hi",
    "tr",
    "pl",
    "sv",
    "uk",
    "vi",
    "id",
] as const;

function readLanguage(formData: FormData): string {
    const raw = formData.get("language");

    if (typeof raw !== "string") return "auto";

    return (LANGUAGE_CODES as readonly string[]).includes(raw) ? raw : "auto";
}

export async function POST(request: NextRequest) {
    // Fail fast and clearly if the AI provider isn't configured — before
    // spending a signed-in user's daily allowance on a feature that can't run.
    if (!process.env.OPENAI_API_KEY?.trim()) {
        return errorResponse(
            new MediaError(
                "The AI Subtitle Generator isn't configured yet. Set the OPENAI_API_KEY environment variable and redeploy.",
                501
            )
        );
    }

    const access = await guardToolRun();
    if (isRefused(access)) return access;

    const startedAt = Date.now();
    let tempDir: string | null = null;

    try {
        const formData = await request.formData();

        const upload = validateUpload(formData.get("file"), {
            allowed: SUBTITLE_EXTENSIONS,
            maxBytes: MAX_VIDEO_BYTES,
            label: "audio or video file",
        });

        const language = readLanguage(formData);

        tempDir = await createTempDir("ai-subtitles");
        const inputPath = await writeUpload(tempDir, upload);
        const isVideo = VIDEO_EXTENSIONS.includes(upload.extension);

        // Always transcode to a small mono MP3 first. This is what keeps a
        // 500 MB video under Whisper's 25 MB request limit, and it also
        // means a large but long-silent WAV doesn't get rejected just
        // because the *container* is big while the actual speech content
        // compresses to a few MB.
        const transcodedPath = path.join(tempDir, "for-transcription.mp3");

        await runFFmpeg([
            "-y",
            "-i",
            inputPath,
            "-vn",
            "-ac",
            "1",
            "-ar",
            "16000",
            "-c:a",
            "libmp3lame",
            "-b:a",
            "64k",
            transcodedPath,
        ]);

        const transcodedStat = await fs.stat(transcodedPath);

        if (transcodedStat.size > MAX_TRANSCRIBE_BYTES) {
            throw new MediaError(
                "That file is too long to transcribe in one go. Try a recording under about 50 minutes.",
                413
            );
        }

        const audioBuffer = await fs.readFile(transcodedPath);

        const result = await transcribeAudio({
            buffer: audioBuffer,
            filename: `${upload.baseName}.mp3`,
            contentType: "audio/mpeg",
            language,
        });

        await recordUsage(startedAt, {
            fileName: upload.file.name,
            sizeBytes: upload.file.size,
            kind: isVideo ? "video" : "audio",
            tool: "AI Subtitle Generator",
        });

        return NextResponse.json({
            language: result.language,
            durationSeconds: result.durationSeconds,
            segments: result.segments,
            sourceKind: isVideo ? "video" : "audio",
            baseName: upload.baseName,
        });
    } catch (error) {
        return errorResponse(error);
    } finally {
        await cleanupTempDir(tempDir);
    }
}