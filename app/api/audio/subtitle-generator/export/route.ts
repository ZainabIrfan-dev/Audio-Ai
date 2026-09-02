// app/api/audio/subtitle-generator/export/route.ts
//
// Takes the ORIGINAL video plus the user's edited subtitle text and muxes
// them together as a soft (selectable/toggleable) subtitle track — video
// and audio are stream-copied, so this is fast and lossless. This is not a
// burn-in: the captions stay a separate track, same as Netflix-style
// subtitles, and the viewer can turn them on or off.
import { NextRequest } from "next/server";
import path from "path";
import { promises as fs } from "fs";
import {
    VIDEO_EXTENSIONS,
    MAX_VIDEO_BYTES,
    MediaError,
    cleanupTempDir,
    createTempDir,
    errorResponse,
    fileResponse,
    runFFmpeg,
    validateUpload,
    writeUpload,
} from "@/lib/server/media";
import { recordUsage } from "@/lib/server/usage";
import { guardToolRun, isRefused } from "@/lib/server/tool-guard";

export const runtime = "nodejs";
export const maxDuration = 300;

// Generous ceiling against a pathological/oversized subtitle payload —
// well beyond anything a real transcript would produce.
const MAX_SRT_CHARS = 500_000;

export async function POST(request: NextRequest) {
    const access = await guardToolRun();
    if (isRefused(access)) return access;

    const startedAt = Date.now();
    let tempDir: string | null = null;

    try {
        const formData = await request.formData();

        const upload = validateUpload(formData.get("file"), {
            allowed: VIDEO_EXTENSIONS,
            maxBytes: MAX_VIDEO_BYTES,
            label: "video file",
        });

        const srt = formData.get("srt");

        if (typeof srt !== "string" || !srt.trim()) {
            throw new MediaError("No subtitle text was provided.");
        }

        if (srt.length > MAX_SRT_CHARS) {
            throw new MediaError("That subtitle track is too long.");
        }

        tempDir = await createTempDir("ai-subtitles-export");
        const inputPath = await writeUpload(tempDir, upload);

        const srtPath = path.join(tempDir, "subs.srt");
        await fs.writeFile(srtPath, srt, "utf8");

        const outputPath = path.join(tempDir, "output.mp4");

        // mov_text is the subtitle codec MP4 containers understand, so the
        // output is always remuxed to .mp4 regardless of the source
        // container. Video and audio are stream-copied — no re-encoding.
        await runFFmpeg([
            "-y",
            "-i",
            inputPath,
            "-i",
            srtPath,
            "-map",
            "0:v:0",
            "-map",
            "0:a:0?",
            "-map",
            "1:0",
            "-c:v",
            "copy",
            "-c:a",
            "copy",
            "-c:s",
            "mov_text",
            outputPath,
        ]);

        await recordUsage(startedAt, {
            fileName: upload.file.name,
            sizeBytes: upload.file.size,
            kind: "video",
            tool: "AI Subtitle Generator (export)",
        });

        return await fileResponse(outputPath, {
            contentType: "video/mp4",
            downloadName: `${upload.baseName}-subtitled.mp4`,
        });
    } catch (error) {
        return errorResponse(error);
    } finally {
        await cleanupTempDir(tempDir);
    }
}