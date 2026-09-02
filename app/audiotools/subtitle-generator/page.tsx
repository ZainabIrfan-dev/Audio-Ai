"use client";

import React, {
  ChangeEvent,
  DragEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileAudio,
  FileText,
  FileVideo,
  Globe,
  Loader2,
  Pause,
  Play,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import {
  buildSRT,
  buildVTT,
  type SubtitleSegment,
} from "@/lib/subtitles/format";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // matches server MAX_VIDEO_BYTES ceiling

const AUDIO_EXTENSIONS = [
  ".mp3", ".wav", ".m4a", ".m4r", ".ogg", ".oga", ".aac", ".flac", ".webm",
  ".mpeg", ".mpga", ".opus",
];
const VIDEO_EXTENSIONS = [".mp4", ".mov", ".mkv", ".avi", ".m4v", ".mpg"];
const ACCEPTED_EXTENSIONS = [...AUDIO_EXTENSIONS, ...VIDEO_EXTENSIONS];

const LANGUAGE_OPTIONS: { code: string; label: string }[] = [
  { code: "auto", label: "Auto-detect" },
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "nl", label: "Dutch" },
  { code: "ru", label: "Russian" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "zh", label: "Chinese" },
  { code: "ar", label: "Arabic" },
  { code: "hi", label: "Hindi" },
  { code: "tr", label: "Turkish" },
  { code: "pl", label: "Polish" },
  { code: "sv", label: "Swedish" },
  { code: "uk", label: "Ukrainian" },
  { code: "vi", label: "Vietnamese" },
  { code: "id", label: "Indonesian" },
];

interface SubtitleResult {
  language: string;
  durationSeconds: number;
  sourceKind: "audio" | "video";
  baseName: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function languageLabel(code: string): string {
  const match = LANGUAGE_OPTIONS.find(
    (option) =>
      option.code.toLowerCase() === code.toLowerCase() ||
      option.label.toLowerCase() === code.toLowerCase()
  );
  if (match) return match.label;
  // Whisper's verbose_json response names the language in English
  // ("english", not "en") — fall back to a title-cased version of
  // whatever it sent rather than showing it lowercase and unstyled.
  return code.charAt(0).toUpperCase() + code.slice(1);
}

export default function AiSubtitleGeneratorPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isVideoFile, setIsVideoFile] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [language, setLanguage] = useState("auto");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [result, setResult] = useState<SubtitleResult | null>(null);
  const [segments, setSegments] = useState<SubtitleSegment[]>([]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    previewUrlRef.current = previewUrl;
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  const activeMediaEl = (): HTMLMediaElement | null =>
    isVideoFile ? videoRef.current : audioRef.current;

  // Keep playback state in sync with whichever media element is mounted.
  useEffect(() => {
    const el = activeMediaEl();
    if (!el) return;

    const handleTime = () => setCurrentTime(el.currentTime);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const handleMeta = () => {
      if (Number.isFinite(el.duration)) setDuration(el.duration);
    };

    el.addEventListener("timeupdate", handleTime);
    el.addEventListener("play", handlePlay);
    el.addEventListener("pause", handlePause);
    el.addEventListener("ended", handleEnded);
    el.addEventListener("loadedmetadata", handleMeta);

    return () => {
      el.removeEventListener("timeupdate", handleTime);
      el.removeEventListener("play", handlePlay);
      el.removeEventListener("pause", handlePause);
      el.removeEventListener("ended", handleEnded);
      el.removeEventListener("loadedmetadata", handleMeta);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewUrl, isVideoFile]);

  const togglePlay = () => {
    const el = activeMediaEl();
    if (!el) return;
    if (isPlaying) {
      el.pause();
    } else {
      el.play().catch(() => setIsPlaying(false));
    }
  };

  const seekTo = (seconds: number) => {
    const el = activeMediaEl();
    if (!el) return;
    try {
      el.currentTime = seconds;
      setCurrentTime(seconds);
    } catch {
      // Ignore browser-specific seek errors.
    }
  };

  const activeSegmentId = useMemo(() => {
    const active = segments.find(
      (segment) => currentTime >= segment.start && currentTime < segment.end
    );
    return active?.id ?? null;
  }, [segments, currentTime]);

  const activeCaption = useMemo(
    () => segments.find((segment) => segment.id === activeSegmentId)?.text ?? "",
    [segments, activeSegmentId]
  );

  const resetResult = () => {
    setResult(null);
    setSegments([]);
    setError("");
    setExportError("");
    setCurrentTime(0);
  };

  const reset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    resetResult();
    setFile(null);
    setPreviewUrl(null);
    setIsVideoFile(false);
    setLoading(false);
    setIsPlaying(false);
    setDuration(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFile = (selectedFile: File) => {
    setError("");
    resetResult();

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File is larger than the 500 MB limit.");
      return;
    }

    const lower = selectedFile.name.toLowerCase();
    const validExtension = ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));

    if (!validExtension) {
      setError("Please upload a supported audio or video file.");
      return;
    }

    const isVideo = VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext));

    setFile(selectedFile);
    setIsVideoFile(isVideo);
    setDuration(0);
    setCurrentTime(0);
    setIsPlaying(false);

    const newUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl((prevUrl) => {
      if (prevUrl) URL.revokeObjectURL(prevUrl);
      return newUrl;
    });
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;
    processFile(selectedFile);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const droppedFile = event.dataTransfer.files?.[0];
    if (!droppedFile) return;
    processFile(droppedFile);
  };

  const generateSubtitles = async () => {
    if (!file) {
      setError("Please upload an audio or video file first.");
      return;
    }

    setError("");
    resetResult();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("language", language);

      const response = await fetch("/api/audio/subtitle-generator", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Transcription failed with status ${response.status}.`);
      }

      const data = await response.json();

      setResult({
        language: data.language,
        durationSeconds: data.durationSeconds,
        sourceKind: data.sourceKind,
        baseName: data.baseName,
      });
      setSegments(data.segments);
    } catch (err) {
      console.error("Subtitle generation error:", err);
      const message = err instanceof Error ? err.message : "Unknown error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const updateSegmentText = (id: string, text: string) => {
    setSegments((prev) =>
      prev.map((segment) => (segment.id === id ? { ...segment, text } : segment))
    );
  };

  const triggerDownload = (content: string, mimeType: string, fileName: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const downloadSRT = () => {
    if (!result || segments.length === 0) return;
    triggerDownload(
      buildSRT(segments),
      "application/x-subrip;charset=utf-8",
      `${result.baseName}.srt`
    );
  };

  const downloadVTT = () => {
    if (!result || segments.length === 0) return;
    triggerDownload(
      buildVTT(segments),
      "text/vtt;charset=utf-8",
      `${result.baseName}.vtt`
    );
  };

  const exportVideoWithSubtitles = async () => {
    if (!file || !result || segments.length === 0) return;

    setExportError("");
    setExporting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("srt", buildSRT(segments));

      const response = await fetch("/api/audio/subtitle-generator/export", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Export failed with status ${response.status}.`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${result.baseName}-subtitled.mp4`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Subtitle export error:", err);
      const message = err instanceof Error ? err.message : "Unknown error occurred.";
      setExportError(message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/15 to-fuchsia-500/15">
            <Type className="h-7 w-7 text-orange-500" />
          </div>

          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-orange-500">
            <Sparkles className="h-3 w-3" />
            AI-Powered
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            AI Subtitle Generator
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Transcribe audio and video into accurate, timestamped subtitles —
            review, edit, and export in seconds.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6 lg:p-8">
          {!file && (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-colors sm:p-12 ${
                dragActive
                  ? "border-orange-500 bg-orange-500/5"
                  : "border-border hover:border-orange-500/50"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept={`${ACCEPTED_EXTENSIONS.join(",")},audio/*,video/*`}
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-500/10">
                <Upload className="h-7 w-7 text-orange-500" />
              </div>

              <h2 className="text-lg font-semibold">Upload audio or video to transcribe</h2>

              <p className="mt-2 text-sm text-muted-foreground">
                Drag and drop your file here or click to browse
              </p>

              <p className="mt-3 text-xs text-muted-foreground">
                MP3, WAV, M4A, OGG, AAC, FLAC, MP4, MOV, MKV, and more • Max 500 MB
              </p>
            </div>
          )}

          {file && (
            <div className="space-y-6">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">
                  Selected File
                </h2>
                <span className="text-xs text-muted-foreground">
                  {result ? "Transcript ready" : "Ready for AI transcription"}
                </span>
              </div>

              <div className="rounded-2xl border border-border bg-background/40 p-4 sm:p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10">
                      {isVideoFile ? (
                        <FileVideo className="h-5 w-5 text-orange-500" />
                      ) : (
                        <FileAudio className="h-5 w-5 text-orange-500" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm sm:text-base">
                        {file.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={reset}
                    disabled={loading || exporting}
                    className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50 sm:self-auto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Preview player with a live caption overlay for whichever
                    segment is currently playing. */}
                {previewUrl && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">
                      Preview
                    </p>

                    {isVideoFile ? (
                      <div className="relative overflow-hidden rounded-xl border border-border bg-black">
                        <video
                          ref={videoRef}
                          src={previewUrl}
                          className="max-h-80 w-full"
                          controls={false}
                        />
                        {activeCaption && (
                          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-4">
                            <span className="max-w-[90%] rounded-md bg-black/70 px-3 py-1.5 text-center text-sm font-medium text-white">
                              {activeCaption}
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={togglePlay}
                          className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-lg bg-black/60 text-white transition-colors hover:bg-black/80"
                        >
                          {isPlaying ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4 ml-0.5" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-border bg-background/40 p-3">
                        <audio ref={audioRef} src={previewUrl} preload="metadata" className="hidden" />
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={togglePlay}
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-500 transition-colors hover:bg-orange-500/20"
                          >
                            {isPlaying ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4 ml-0.5" />
                            )}
                          </button>
                          <div className="min-w-0 flex-1">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className="h-full bg-orange-500 transition-all"
                                style={{
                                  width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
                                }}
                              />
                            </div>
                            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
                              <span>{formatTime(currentTime)}</span>
                              <span>{formatTime(duration)}</span>
                            </div>
                          </div>
                        </div>
                        {activeCaption && (
                          <p className="mt-3 rounded-lg bg-orange-500/10 px-3 py-2 text-center text-sm font-medium text-foreground">
                            {activeCaption}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Language + generate — hidden once a transcript exists. */}
              {!result && (
                <div className="rounded-xl border border-border p-4">
                  <div className="mb-1 flex items-center gap-2">
                    <Globe className="h-4 w-4 text-orange-500" />
                    <h2 className="font-semibold">Spoken Language</h2>
                  </div>
                  <p className="mb-4 text-xs text-muted-foreground">
                    Auto-detect works well for most files — pick a language
                    only if the automatic result comes out wrong.
                  </p>

                  <select
                    value={language}
                    onChange={(event) => setLanguage(event.target.value)}
                    disabled={loading}
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium outline-none transition-colors focus:ring-1 focus:ring-orange-500 disabled:opacity-60 sm:w-64"
                  >
                    {LANGUAGE_OPTIONS.map((option) => (
                      <option key={option.code} value={option.code}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!result && (
                <button
                  type="button"
                  onClick={generateSubtitles}
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Transcribing with AI... this can take a minute
                    </>
                  ) : (
                    <>
                      <Type className="h-4 w-4" />
                      Generate Subtitles
                    </>
                  )}
                </button>
              )}

              {/* Review / edit + export */}
              {result && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10">
                      <CheckCircle2 className="h-5 w-5 text-orange-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">
                        Transcript ready — {segments.length} segment
                        {segments.length === 1 ? "" : "s"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Detected language: {languageLabel(result.language)} •{" "}
                        {formatTime(result.durationSeconds)} total
                      </p>
                    </div>
                  </div>

                  <div>
                    <h2 className="mb-2 font-semibold">Review &amp; Edit</h2>
                    <div className="max-h-96 space-y-2 overflow-y-auto rounded-xl border border-border p-2">
                      {segments.map((segment) => {
                        const isActive = segment.id === activeSegmentId;
                        return (
                          <div
                            key={segment.id}
                            className={`flex gap-3 rounded-lg border p-3 transition-colors ${
                              isActive
                                ? "border-orange-500 bg-orange-500/5"
                                : "border-transparent hover:bg-muted/40"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => seekTo(segment.start)}
                              className="mt-1 shrink-0 rounded-md bg-orange-500/10 px-2 py-1 font-mono text-[11px] font-semibold text-orange-500 transition-colors hover:bg-orange-500/20"
                            >
                              {formatTime(segment.start)}
                            </button>

                            <textarea
                              value={segment.text}
                              onChange={(event) =>
                                updateSegmentText(segment.id, event.target.value)
                              }
                              rows={1}
                              className="min-h-[2.25rem] w-full resize-y rounded-md border border-transparent bg-transparent px-2 py-1 text-sm outline-none transition-colors focus:border-border focus:bg-background"
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={downloadSRT}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition-colors hover:bg-muted"
                    >
                      <FileText className="h-4 w-4" />
                      Download .SRT
                    </button>
                    <button
                      type="button"
                      onClick={downloadVTT}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition-colors hover:bg-muted"
                    >
                      <FileText className="h-4 w-4" />
                      Download .VTT
                    </button>
                  </div>

                  {result.sourceKind === "video" && (
                    <div className="space-y-3 rounded-xl border border-border bg-background/40 p-4">
                      <div>
                        <h3 className="text-sm font-semibold">
                          Export video with subtitles
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          Adds your edited captions to the video as a
                          toggleable subtitle track (MP4).
                        </p>
                      </div>

                      {exportError && (
                        <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>{exportError}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={exportVideoWithSubtitles}
                        disabled={exporting}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {exporting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Exporting...
                          </>
                        ) : (
                          <>
                            <Download className="h-4 w-4" />
                            Export Video with Subtitles
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}