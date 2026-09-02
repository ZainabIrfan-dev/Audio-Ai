// app/api/audio/enhance/route.ts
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
import { enhanceAudio, type EnhanceOptions } from "@/lib/ai/auphonic";
import { recordUsage } from "@/lib/server/usage";
import { guardToolRun, isRefused } from "@/lib/server/tool-guard";

export const runtime = "nodejs";
export const maxDuration = 300;

const ENHANCE_EXTENSIONS = [...AUDIO_EXTENSIONS, ...VIDEO_EXTENSIONS];

// media.ts doesn't export a mime lookup — small local map instead of
// pulling one in from elsewhere. Only needs to cover what we ever send
// to Auphonic as the *input* file's content type.
const AUDIO_MIME_TYPES: Record<string, string> = {
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".m4r": "audio/mp4",
  ".ogg": "audio/ogg",
  ".oga": "audio/ogg",
  ".aac": "audio/aac",
  ".flac": "audio/flac",
  ".webm": "audio/webm",
  ".mpeg": "audio/mpeg",
  ".mpga": "audio/mpeg",
  ".opus": "audio/opus",
};

function audioMimeType(extension: string): string {
  return AUDIO_MIME_TYPES[extension] ?? "application/octet-stream";
}

function readToggle(formData: FormData, key: string, fallback: boolean): boolean {
  const raw = formData.get(key);
  if (raw === null) return fallback;
  return raw === "true" || raw === "1";
}

export async function POST(request: NextRequest) {
  // Fail fast and clearly if the AI provider isn't configured — before
  // spending a signed-in user's daily allowance on a feature that can't run.
  if (!process.env.AUPHONIC_API_KEY?.trim()) {
    return errorResponse(
      new MediaError(
        "The AI Audio Enhancer isn't configured yet. Set the AUPHONIC_API_KEY environment variable and redeploy.",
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
      allowed: ENHANCE_EXTENSIONS,
      maxBytes: MAX_VIDEO_BYTES,
      label: "audio or video file",
    });

    const options: EnhanceOptions = {
      noiseReduction: readToggle(formData, "noiseReduction", true),
      voiceClarity: readToggle(formData, "voiceClarity", true),
      echoReduction: readToggle(formData, "echoReduction", false),
      humReduction: readToggle(formData, "humReduction", false),
    };

    tempDir = await createTempDir("ai-enhance");

    const inputPath = await writeUpload(tempDir, upload);
    const isVideo = VIDEO_EXTENSIONS.includes(upload.extension);

    // Video input: extract just the audio track first, same approach as
    // the existing Video to Audio tool.
    let audioPath = inputPath;
    let audioExtension = upload.extension;

    if (isVideo) {
      audioPath = path.join(tempDir, "extracted.m4a");
      audioExtension = ".m4a";

      await runFFmpeg([
        "-y", "-i", inputPath, "-vn", "-c:a", "aac", "-b:a", "256k", audioPath,
      ]);
    }

    const audioBuffer = await fs.readFile(audioPath);

    const { buffer: enhancedBuffer, stats } = await enhanceAudio({
      buffer: audioBuffer,
      filename: `${upload.baseName}${audioExtension}`,
      contentType: audioMimeType(audioExtension),
      options,
    });

    if (enhancedBuffer.length === 0) {
      throw new MediaError("AI enhancement produced an empty file.", 500);
    }

    await recordUsage(startedAt, {
      fileName: upload.file.name,
      sizeBytes: upload.file.size,
      kind: "audio",
      tool: "AI Audio Enhancer",
    });

    // Built manually (not via fileResponse) because we need to attach the
    // before/after stat headers on top of the usual download headers —
    // fileResponse() in lib/server/media.ts only accepts contentType and
    // downloadName, so this mirrors it rather than changing that shared
    // helper that every other tool route also depends on.
    // NOTE: deliberately no Content-Disposition: attachment header here.
    // This response is consumed by the frontend's own `fetch()` call and
    // turned into a blob in JS — it's never a real browser-level download,
    // and the actual "save to disk" step happens later, client-side, when
    // the user clicks Download. Marking this response "attachment" was
    // making download-manager browser extensions (e.g. IDM's "Advanced
    // Browser Integration", which watches ALL network traffic for
    // attachment-style responses, not just clicks) grab it and try to
    // re-request this URL themselves. Since they can only replay it as a
    // GET and this route only implements POST, that always failed with a
    // 405 — which is what IDM's "same file requested twice" error dialog
    // was actually reporting.
    const headers: Record<string, string> = {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(enhancedBuffer.length),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };

    if (stats?.input?.loudness && stats?.output?.loudness) {
      headers["X-Enhance-Loudness-Before"] = String(stats.input.loudness[0]);
      headers["X-Enhance-Loudness-After"] = String(stats.output.loudness[0]);
    }
    if (stats?.input?.noise_level) {
      headers["X-Enhance-Noise-Level-Before"] = String(stats.input.noise_level[0]);
    }
    if (stats?.input?.snr && stats?.output?.snr) {
      headers["X-Enhance-Snr-Before"] = String(stats.input.snr[0]);
      headers["X-Enhance-Snr-After"] = String(stats.output.snr[0]);
    }

    return new NextResponse(new Uint8Array(enhancedBuffer), {
      status: 200,
      headers,
    });
  } catch (error) {
    return errorResponse(error);
  } finally {
    await cleanupTempDir(tempDir);
  }
}