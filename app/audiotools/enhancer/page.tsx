"use client";

import React, {
  ChangeEvent,
  DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Ear,
  FileAudio,
  Loader2,
  Pause,
  Play,
  Sparkles,
  Trash2,
  Wand2,
  Wind,
  Waves as WavesIcon,
} from "lucide-react";

// Minimal typing for the File System Access API (Chromium-only, not yet in
// TS's default DOM lib). Used by handleDownload below to skip the browser's
// Downloads manager entirely — see the comment there for why.
interface SaveFilePickerType {
  description?: string;
  accept: Record<string, string[]>;
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: SaveFilePickerType[];
}

interface FileSystemWritableFileStream {
  write(data: Blob): Promise<void>;
  close(): Promise<void>;
}

interface FileSystemFileHandle {
  createWritable(): Promise<FileSystemWritableFileStream>;
}

declare global {
  interface Window {
    showSaveFilePicker?: (
      options?: SaveFilePickerOptions
    ) => Promise<FileSystemFileHandle>;
  }
}

const MAX_FILE_SIZE = 500 * 1024 * 1024; // matches server MAX_VIDEO_BYTES ceiling

const ACCEPTED_EXTENSIONS = [
  ".mp3", ".wav", ".m4a", ".m4r", ".ogg", ".oga", ".aac", ".flac", ".webm",
  ".mpeg", ".mpga", ".opus",
  ".mp4", ".mov", ".mkv", ".avi", ".m4v", ".mpg",
];

interface EnhanceOption {
  key: "noiseReduction" | "voiceClarity" | "echoReduction" | "humReduction";
  label: string;
  description: string;
  icon: typeof Wand2;
}

const ENHANCE_OPTIONS: EnhanceOption[] = [
  {
    key: "noiseReduction",
    label: "Noise Reduction",
    description: "Remove background hiss and steady noise.",
    icon: Wand2,
  },
  {
    key: "voiceClarity",
    label: "Voice Clarity",
    description: "AI voice restoration for a clearer, studio-like sound.",
    icon: Ear,
  },
  {
    key: "echoReduction",
    label: "Echo / Reverb Reduction",
    description: "Tighten up roomy or echoey recordings.",
    icon: WavesIcon,
  },
  {
    key: "humReduction",
    label: "Hum / Wind Reduction",
    description: "Cut mains hum and low rumbling wind noise.",
    icon: Wind,
  },
];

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

function sanitizeFileName(name: string): string {
  return (
    name
      .replace(/\.[^/.]+$/, "")
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_")
      .trim()
      .slice(0, 100) || "audio"
  );
}

/** Small inline audio player used for both the "before" and "after" cards. */
function CompactPlayer({
  src,
  accent = "orange",
}: {
  src: string;
  accent?: "orange" | "emerald";
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    // Reset immediately when the source changes so a stale duration/time
    // from a previous track never lingers on screen.
    setDuration(0);
    setCurrentTime(0);
    setIsPlaying(false);

    const handleTime = () => setCurrentTime(audio.currentTime);
    const handleEnded = () => setIsPlaying(false);

    const applyDuration = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
        return true;
      }
      return false;
    };

    const handleDurationChange = () => {
      applyDuration();
    };

    const handleMeta = () => {
      // Blob URLs for server-generated MP3s (no accurate duration header
      // in the stream) often report `Infinity` here in Chrome/Firefox.
      // Force the browser to index the whole file by seeking near the
      // end; it then fires `durationchange` with the real, finite value.
      if (!applyDuration()) {
        const resumeAt = audio.currentTime;
        audio.currentTime = 1e101;
        const handleSeekedForDuration = () => {
          audio.removeEventListener("seeked", handleSeekedForDuration);
          applyDuration();
          audio.currentTime = resumeAt;
        };
        audio.addEventListener("seeked", handleSeekedForDuration);
      }
    };

    audio.addEventListener("timeupdate", handleTime);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("loadedmetadata", handleMeta);
    audio.addEventListener("durationchange", handleDurationChange);
    return () => {
      audio.removeEventListener("timeupdate", handleTime);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("loadedmetadata", handleMeta);
      audio.removeEventListener("durationchange", handleDurationChange);
    };
  }, [src]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const colors =
    accent === "emerald"
      ? { bg: "bg-emerald-500/10", text: "text-emerald-500", hoverBg: "hover:bg-emerald-500/20" }
      : { bg: "bg-orange-500/10", text: "text-orange-500", hoverBg: "hover:bg-orange-500/20" };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background/40 p-3">
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />
      <button
        type="button"
        onClick={toggle}
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${colors.bg} ${colors.text} ${colors.hoverBg} transition-colors`}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={`h-full ${accent === "emerald" ? "bg-emerald-500" : "bg-orange-500"} transition-all`}
            style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}

export default function AiAudioEnhancerPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const originalUrlRef = useRef<string | null>(null);
  const enhancedUrlRef = useRef<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [options, setOptions] = useState({
    noiseReduction: true,
    voiceClarity: true,
    echoReduction: false,
    humReduction: false,
  });

  const [enhancedBlob, setEnhancedBlob] = useState<Blob | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [stats, setStats] = useState<{
    noiseBeforeDb: number | null;
    snrBefore: number | null;
    snrAfter: number | null;
  } | null>(null);

  useEffect(() => {
    originalUrlRef.current = originalUrl;
  }, [originalUrl]);

  useEffect(() => {
    enhancedUrlRef.current = enhancedUrl;
  }, [enhancedUrl]);

  useEffect(() => {
    return () => {
      if (originalUrlRef.current) URL.revokeObjectURL(originalUrlRef.current);
      if (enhancedUrlRef.current) URL.revokeObjectURL(enhancedUrlRef.current);
    };
  }, []);

  const clearResult = () => {
    if (enhancedUrl) URL.revokeObjectURL(enhancedUrl);
    setEnhancedBlob(null);
    setEnhancedUrl(null);
    setFileName("");
    setStats(null);
  };

  const reset = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    clearResult();
    setFile(null);
    setOriginalUrl(null);
    setLoading(false);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFile = (selectedFile: File) => {
    setError("");
    clearResult();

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

    setFile(selectedFile);

    const newUrl = URL.createObjectURL(selectedFile);
    setOriginalUrl((prevUrl) => {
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

  const toggleOption = (key: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
    clearResult();
  };

  const executeEnhance = async () => {
    setError("");
    clearResult();

    if (!file) {
      setError("Please upload an audio or video file first.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("noiseReduction", String(options.noiseReduction));
      formData.append("voiceClarity", String(options.voiceClarity));
      formData.append("echoReduction", String(options.echoReduction));
      formData.append("humReduction", String(options.humReduction));

       const response = await fetch("/api/audio/enhance", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Enhancement failed with status ${response.status}`);
      }

      const noiseBefore = response.headers.get("X-Enhance-Noise-Level-Before");
      const snrBefore = response.headers.get("X-Enhance-Snr-Before");
      const snrAfter = response.headers.get("X-Enhance-Snr-After");

      if (noiseBefore || snrBefore || snrAfter) {
        setStats({
          noiseBeforeDb: noiseBefore ? Number(noiseBefore) : null,
          snrBefore: snrBefore ? Number(snrBefore) : null,
          snrAfter: snrAfter ? Number(snrAfter) : null,
        });
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const baseName = sanitizeFileName(file.name);

      setEnhancedBlob(blob);
      setEnhancedUrl(url);
      setFileName(`${baseName}-enhanced.mp3`);
    } catch (err) {
      console.error("AI enhance error:", err);
      const message = err instanceof Error ? err.message : "Unknown error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    const trimmedName = fileName.trim();
    const finalName = trimmedName || "audio-enhanced.mp3";

    // Prefer the File System Access API when the browser supports it
    // (Chrome, Edge, and other Chromium browsers). It writes the file
    // straight to disk through a native save dialog and never touches the
    // browser's Downloads manager — which is specifically what IDM's
    // "Advanced Browser Integration" hooks into via chrome.downloads. A
    // blob: URL "downloaded" through the classic <a download> + click()
    // trick still fires a Downloads-manager event that IDM tries to grab
    // and re-request, which fails because blob: URLs only exist inside
    // this page (hence IDM's "same file requested twice" error). Going
    // through showSaveFilePicker sidesteps that path completely.
    if (enhancedBlob && window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: finalName,
          types: [
            {
              description: "MP3 audio",
              accept: { "audio/mpeg": [".mp3"] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(enhancedBlob);
        await writable.close();
        return;
      } catch (err) {
        // User cancelled the native picker — don't fall back, they chose
        // not to save. Any other failure (unsupported context, etc.)
        // falls through to the classic download below.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }

    if (!enhancedUrl) return;
    const anchor = document.createElement("a");
    anchor.href = enhancedUrl;
    anchor.download = finalName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const activeOptionCount = Object.values(options).filter(Boolean).length;

  return (
    <main className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/15 to-fuchsia-500/15">
            <Wand2 className="h-7 w-7 text-orange-500" />
          </div>

          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-orange-500">
            <Sparkles className="h-3 w-3" />
            AI-Powered
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            AI Audio Enhancer
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Reduce noise, tighten echo, and restore voice clarity automatically —
            powered by AI audio restoration, not a basic filter.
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
                <Wand2 className="h-7 w-7 text-orange-500" />
              </div>

              <h2 className="text-lg font-semibold">Upload audio or video to enhance</h2>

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
                  Ready for AI enhancement
                </span>
              </div>

              <div className="rounded-2xl border border-border bg-background/40 p-4 sm:p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10">
                      <FileAudio className="h-5 w-5 text-orange-500" />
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
                    disabled={loading}
                    className="flex h-9 w-9 shrink-0 items-center justify-center self-end rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50 sm:self-auto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {originalUrl && !enhancedUrl && (
                  <div className="mt-4">
                    <p className="mb-2 text-xs font-medium text-muted-foreground">Preview</p>
                    <CompactPlayer src={originalUrl} accent="orange" />
                  </div>
                )}
              </div>

              {/* Enhancement options */}
              <div className="rounded-xl border border-border p-4">
                <div className="mb-1 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-orange-500" />
                  <h2 className="font-semibold">Enhancement Focus</h2>
                </div>
                <p className="mb-4 text-xs text-muted-foreground">
                  Choose what the AI should focus on — {activeOptionCount} of{" "}
                  {ENHANCE_OPTIONS.length} selected.
                </p>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {ENHANCE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isActive = options[option.key];
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => toggleOption(option.key)}
                        disabled={loading}
                        aria-pressed={isActive}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                          isActive
                            ? "border-orange-500 bg-orange-500/5"
                            : "border-border hover:border-orange-500/40"
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isActive
                              ? "bg-orange-500 text-white"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold">{option.label}</p>
                            {isActive && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {option.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {!enhancedBlob && (
                <button
                  type="button"
                  onClick={executeEnhance}
                  disabled={loading || activeOptionCount === 0}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Enhancing with AI... this can take a minute
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4" />
                      Enhance Audio with AI
                    </>
                  )}
                </button>
              )}

              {/* Before / after + download */}
              {enhancedBlob && enhancedUrl && (
                <div className="space-y-4 rounded-xl border border-border bg-muted/20 p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/10">
                      <CheckCircle2 className="h-5 w-5 text-orange-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Your enhanced audio is ready</p>
                      <p className="text-xs text-muted-foreground">
                        Compare before and after, then download.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs font-medium text-muted-foreground">Before</p>
                      {originalUrl && <CompactPlayer src={originalUrl} accent="orange" />}
                    </div>
                    <div>
                      <p className="mb-2 flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        <Sparkles className="h-3 w-3" /> After (AI Enhanced)
                      </p>
                      <CompactPlayer src={enhancedUrl} accent="emerald" />
                    </div>
                  </div>

                  {stats && (stats.snrBefore !== null || stats.noiseBeforeDb !== null) && (
                    <div className="flex flex-wrap gap-2">
                      {stats.snrBefore !== null && stats.snrAfter !== null && (
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          Signal-to-noise: {stats.snrBefore.toFixed(1)} dB → {stats.snrAfter.toFixed(1)} dB
                        </span>
                      )}
                      {stats.noiseBeforeDb !== null && (
                        <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
                          Original noise floor: {stats.noiseBeforeDb.toFixed(1)} dB
                        </span>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="resultFileName"
                      className="mb-2 block text-xs font-medium text-muted-foreground"
                    >
                      Rename
                    </label>
                    <input
                      id="resultFileName"
                      type="text"
                      value={fileName}
                      onChange={(e) => setFileName(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold outline-none transition-colors focus:ring-1 focus:ring-orange-500"
                      spellCheck={false}
                    />
                  </div>

                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
                    >
                      <Download className="h-4 w-4" />
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={clearResult}
                      className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted"
                    >
                      Try different settings
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}