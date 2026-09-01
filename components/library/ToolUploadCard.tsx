"use client";

import React from "react";
import { FileAudio, Sparkles, UploadCloud } from "lucide-react";

interface ToolUploadCardProps {
  inputRef: React.RefObject<HTMLInputElement>;
  accept?: string;
  onFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDrop?: (e: React.DragEvent<HTMLDivElement>) => void;
  onClick?: () => void;
  title?: string;
  subtitle?: string;
  formatsText?: string;
  maxSizeText?: string;
}

/**
 * The shared drop target used by tools that do not draw their own.
 *
 * It now tracks drag state internally. Previously the zone looked identical
 * whether or not a file was hovering over it, so there was no confirmation
 * that a drop would actually land — the only feedback came after release.
 */
export function ToolUploadCard({
  inputRef,
  accept = "audio/*,.mp3,.wav,.m4a,.ogg,.aac,.flac,.webm",
  onFileChange,
  onDrop,
  onClick,
  title = "Upload an audio file",
  subtitle = "Drag and drop your file here, or click to browse",
  formatsText = "MP3, WAV, M4A, OGG, AAC, FLAC, WEBM",
  maxSizeText = "Max 100 MB",
}: ToolUploadCardProps) {
  const [isDragging, setIsDragging] = React.useState(false);

  const openPicker = onClick ?? (() => inputRef.current?.click());

  return (
    <div className="surface-card overflow-hidden p-3 sm:p-4">
      <div
        role="button"
        tabIndex={0}
        onClick={openPicker}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openPicker();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          // Only clear when the pointer actually leaves the zone, not when it
          // crosses one of the child elements inside it.
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setIsDragging(false);
          }
        }}
        onDrop={(event) => {
          setIsDragging(false);
          onDrop?.(event);
        }}
        className={`
          group
          relative
          flex
          min-h-[248px]
          cursor-pointer
          flex-col
          items-center
          justify-center
          overflow-hidden
          rounded-xl
          border
          border-dashed
          px-6
          py-10
          text-center
          transition-all
          duration-300
          ease-studio
          sm:min-h-[280px]
          ${
            isDragging
              ? "border-amber bg-amber/[0.07] shadow-glow"
              : "border-paper-border bg-paper-soft/50 hover:border-amber/50 hover:bg-paper-soft dark:border-ink-border dark:bg-ink-soft/40 dark:hover:bg-ink-soft"
          }
        `}
      >
        {/* Ambient wash behind the icon */}
        <span
          aria-hidden="true"
          className={`
            pointer-events-none
            absolute
            left-1/2
            top-1/2
            h-56
            w-56
            -translate-x-1/2
            -translate-y-1/2
            rounded-full
            bg-glow-amber
            transition-opacity
            duration-500
            ${isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-70"}
          `}
        />

        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={onFileChange}
          className="hidden"
        />

        <span
          className={`
            relative
            flex
            h-16
            w-16
            items-center
            justify-center
            rounded-2xl
            border
            border-amber/25
            bg-amber/10
            text-amber
            transition-transform
            duration-300
            ease-studio
            ${isDragging ? "scale-110" : "group-hover:-translate-y-1"}
          `}
        >
          {isDragging ? (
            <FileAudio className="h-7 w-7" strokeWidth={1.7} />
          ) : (
            <UploadCloud className="h-7 w-7" strokeWidth={1.7} />
          )}

          {isDragging && (
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-pulse-ring rounded-2xl border border-amber"
            />
          )}
        </span>

        <h2 className="relative mt-6 font-display text-lg font-semibold tracking-[-0.02em] text-graphite dark:text-mist">
          {isDragging ? "Drop it here" : title}
        </h2>

        <p className="relative mt-2 max-w-sm text-[13px] leading-6 text-graphite-muted dark:text-mist-muted">
          {isDragging ? "Release to load your file." : subtitle}
        </p>

        <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
          <span
            className="
              inline-flex
              items-center
              gap-1.5
              rounded-full
              border
              border-paper-border
              bg-paper-surface
              px-3
              py-1.5
              font-mono
              text-[9.5px]
              uppercase
              tracking-[0.12em]
              text-graphite-muted
              dark:border-ink-border
              dark:bg-ink-surface
              dark:text-mist-muted
            "
          >
            <Sparkles className="h-3 w-3 text-amber" strokeWidth={2} />
            {formatsText}
          </span>

          <span
            className="
              rounded-full
              border
              border-paper-border
              bg-paper-surface
              px-3
              py-1.5
              font-mono
              text-[9.5px]
              uppercase
              tracking-[0.12em]
              text-graphite-faint
              dark:border-ink-border
              dark:bg-ink-surface
              dark:text-mist-faint
            "
          >
            {maxSizeText}
          </span>
        </div>
      </div>
    </div>
  );
}
