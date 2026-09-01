import {
  AudioWaveform,
  BarChart3,
  BellRing,
  CirclePlay,
  Clapperboard,
  Crop,
  Eraser,
  FileSearch,
  Film,
  Gauge,
  Layers,
  Minimize2,
  MonitorPlay,
  Music4,
  RefreshCw,
  Repeat,
  Rewind,
  Split,
  Sunrise,
} from "lucide-react";

export type ToolCategory = "Audio" | "Video" | "Utilities";

export type ToolVisual =
  | "waveform"
  | "split"
  | "merge"
  | "convert"
  | "bars"
  | "fade"
  | "speed"
  | "pitch"
  | "silence"
  | "video"
  | "player"
  | "ringtone"
  | "info"
  | "reverse";

export interface AudioTool {
  name: string;
  description: string;
  category: ToolCategory;
  href: string;
  icon: typeof AudioWaveform;
  visual: ToolVisual;
  featured?: boolean;
  badge?: string;
  keywords?: string[];
}

/**
 * The toolkit, in the order it is presented.
 *
 * Names are verb-first — "Trim Audio", not "Audio Trimmer". The list is the
 * first thing on the site now that the marketing landing page is gone, so a
 * visitor is scanning for the ACTION they came to perform. A column of nouns
 * all ending in "-er" makes them read the whole card to find it.
 *
 * Descriptions are one line and say what the tool does, in the same plain
 * register throughout. An earlier pass wrote them as asides — "no chipmunk
 * voices", "without wrecking the sound" — which read as nineteen different
 * voices rather than one product. The card clamps to two lines at narrow
 * widths, so anything past roughly 60 characters risks being cut.
 *
 * Every icon in the list is distinct. Four tools previously shared FileVideo
 * and two shared Music2, which defeated the point of having an icon at all —
 * at a glance the video block was one repeated glyph.
 */
export const AUDIO_TOOLS: AudioTool[] = [
  // ---------------------------------------------------------------- Audio
  {
    name: "Trim Audio",
    description: "Keep the exact section you need and remove the rest.",
    category: "Audio",
    href: "/audiotools/trimmer",
    icon: Crop,
    visual: "waveform",
    featured: true,
    badge: "Most used",
    keywords: ["trim", "cut", "crop", "audio", "mp3", "wav"],
  },

  {
    name: "Split Audio",
    description: "Divide one long file into separate parts.",
    category: "Audio",
    href: "/audiotools/splitter",
    icon: Split,
    visual: "split",
    featured: true,
    keywords: ["split", "divide", "audio", "parts", "sections"],
  },

  {
    name: "Merge Audio",
    description: "Combine several tracks into one continuous file.",
    category: "Audio",
    href: "/audiotools/merger",
    icon: Layers,
    visual: "merge",
    featured: true,
    keywords: ["merge", "combine", "join", "audio", "tracks"],
  },

  {
    name: "Convert Audio",
    description: "Move between MP3, WAV, FLAC, AAC and more.",
    category: "Audio",
    href: "/audiotools/converter",
    icon: Repeat,
    visual: "convert",
    featured: true,
    keywords: ["convert", "conversion", "mp3", "wav", "aac", "flac", "ogg"],
  },

  {
    name: "Compress Audio",
    description: "Reduce file size while preserving quality.",
    category: "Audio",
    href: "/audiotools/compressor",
    icon: Minimize2,
    visual: "bars",
    keywords: ["compress", "compression", "size", "audio", "quality", "bitrate"],
  },

  {
    name: "Normalize Volume",
    description: "Balance loudness for a consistent listening level.",
    category: "Audio",
    href: "/audiotools/volume-normalizer",
    icon: BarChart3,
    visual: "waveform",
    keywords: ["volume", "normalize", "loudness", "audio", "sound", "gain"],
  },

  {
    name: "Fade In & Out",
    description: "Add a smooth fade to the start and end of a track.",
    category: "Audio",
    href: "/audiotools/fade",
    icon: Sunrise,
    visual: "fade",
    keywords: ["fade", "fade in", "fade out", "audio", "effect"],
  },

  {
    name: "Change Speed",
    description: "Adjust playback speed without distorting the pitch.",
    category: "Audio",
    href: "/audiotools/speed",
    icon: Gauge,
    visual: "speed",
    keywords: ["speed", "tempo", "faster", "slower", "audio"],
  },

  {
    name: "Change Pitch",
    description: "Shift the key up or down without changing the tempo.",
    category: "Audio",
    href: "/audiotools/pitch",
    icon: Music4,
    visual: "pitch",
    keywords: ["pitch", "voice", "tone", "key", "audio", "music"],
  },

  {
    name: "Remove Silence",
    description: "Detect and remove silent sections automatically.",
    category: "Audio",
    href: "/audiotools/silence-remover",
    icon: Eraser,
    visual: "silence",
    keywords: ["silence", "remove", "pause", "gap", "audio", "voice"],
  },

  // ---------------------------------------------------------------- Video
  {
    name: "Extract Audio",
    description: "Save the audio track from any video file.",
    category: "Video",
    href: "/videotools/video-to-audio",
    icon: Clapperboard,
    visual: "video",
    featured: true,
    badge: "Popular",
    keywords: ["video", "audio", "extract", "rip", "mp4", "mp3"],
  },

  {
    name: "Trim Video",
    description: "Cut your video down to the section you need.",
    category: "Video",
    href: "/videotools/video-trimmer",
    icon: Film,
    visual: "video",
    keywords: ["video", "trim", "cut", "crop", "clip"],
  },

  {
    name: "Convert Video",
    description: "Switch between MP4, MOV, WEBM and more.",
    category: "Video",
    href: "/videotools/video-converter",
    icon: RefreshCw,
    visual: "convert",
    keywords: ["video", "convert", "mp4", "mov", "webm"],
  },

  {
    name: "Play Video",
    description: "Preview video files with full playback controls.",
    category: "Video",
    href: "/videotools/video-player",
    icon: MonitorPlay,
    visual: "player",
    keywords: ["video", "player", "preview", "play", "watch"],
  },

  // ------------------------------------------------------------ Utilities
  {
    name: "View Waveform",
    description: "Visualize a track before you edit it.",
    category: "Utilities",
    href: "/othertools/waveform-viewer",
    icon: AudioWaveform,
    visual: "waveform",
    keywords: ["waveform", "visualize", "analyze", "audio", "peaks"],
  },

  {
    name: "Create Ringtone",
    description: "Turn any track into a ringtone for your phone.",
    category: "Utilities",
    href: "/othertools/ringtone-maker",
    icon: BellRing,
    visual: "ringtone",
    keywords: ["ringtone", "mobile", "phone", "audio", "music", "alarm"],
  },

  {
    name: "Reverse Audio",
    description: "Play and export a track in reverse.",
    category: "Utilities",
    href: "/othertools/reverse-audio",
    icon: Rewind,
    visual: "reverse",
    keywords: ["reverse", "backward", "audio", "sound", "effect"],
  },

  {
    name: "Inspect File",
    description: "View bitrate, codec, duration and metadata.",
    category: "Utilities",
    href: "/othertools/file-information",
    icon: FileSearch,
    visual: "info",
    keywords: ["file", "information", "metadata", "media", "details", "codec"],
  },

  {
    name: "Play Audio",
    description: "Focused playback with precise scrubbing.",
    category: "Utilities",
    href: "/othertools/audio-player",
    icon: CirclePlay,
    visual: "player",
    keywords: ["audio", "player", "play", "preview", "listen"],
  },
];

/** Tab / heading order. Declared once so every consumer agrees on it. */
export const TOOL_CATEGORIES: ToolCategory[] = ["Audio", "Video", "Utilities"];
