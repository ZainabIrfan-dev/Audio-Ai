// lib/subtitles/format.ts
//
// Pure formatting helpers for subtitle segments. Shared between the client
// (building SRT/VTT blobs to download after the user edits the transcript)
// and the export API route (writing the .srt that ffmpeg muxes into a
// video). No side effects and no "server-only" import, so this file is
// safe to bundle into client code as well.

export interface SubtitleSegment {
    id: string;
    start: number; // seconds
    end: number; // seconds
    text: string;
}

function pad(value: number, size = 2): string {
    return String(Math.floor(value)).padStart(size, "0");
}

function splitSeconds(totalSeconds: number): {
    hours: number;
    minutes: number;
    seconds: number;
    millis: number;
} {
    const clamped = Math.max(0, totalSeconds);
    const hours = Math.floor(clamped / 3600);
    const minutes = Math.floor((clamped % 3600) / 60);
    const seconds = Math.floor(clamped % 60);
    const millis = Math.round((clamped - Math.floor(clamped)) * 1000);

    return { hours, minutes, seconds, millis };
}

export function formatSRTTimestamp(totalSeconds: number): string {
    const { hours, minutes, seconds, millis } = splitSeconds(totalSeconds);

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)},${pad(millis, 3)}`;
}

export function formatVTTTimestamp(totalSeconds: number): string {
    const { hours, minutes, seconds, millis } = splitSeconds(totalSeconds);

    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}.${pad(millis, 3)}`;
}

/** Builds an .srt file from segments, in order, 1-indexed as the format requires. */
export function buildSRT(segments: SubtitleSegment[]): string {
    return segments
        .map((segment, index) => {
            const start = formatSRTTimestamp(segment.start);
            const end = formatSRTTimestamp(segment.end);

            return `${index + 1}\n${start} --> ${end}\n${segment.text.trim()}\n`;
        })
        .join("\n");
}

/** Builds a .vtt file from segments. */
export function buildVTT(segments: SubtitleSegment[]): string {
    const cues = segments
        .map((segment) => {
            const start = formatVTTTimestamp(segment.start);
            const end = formatVTTTimestamp(segment.end);

            return `${start} --> ${end}\n${segment.text.trim()}\n`;
        })
        .join("\n");

    return `WEBVTT\n\n${cues}`;
}