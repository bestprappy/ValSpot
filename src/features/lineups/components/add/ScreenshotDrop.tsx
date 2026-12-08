"use client";

import { useEffect, useId, useState, type DragEvent } from "react";
import Image from "next/image";
import { ImageUpIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

interface ScreenshotDropProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  /** Screenshot already saved for the lineup being edited. */
  currentSrc?: string | null;
}

function firstImage(files: Iterable<File> | null | undefined): File | null {
  for (const file of files ?? []) {
    if (ACCEPTED_TYPES.includes(file.type)) return file;
  }
  return null;
}

/**
 * 16:9 drop zone for the lineup screenshot. Drop a file, browse for one, or
 * paste a screenshot from the clipboard (Ctrl+V) anywhere on the page.
 */
export function ScreenshotDrop({
  file,
  onFileChange,
  currentSrc = null,
}: ScreenshotDropProps) {
  const inputId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the URL must be created and revoked alongside the file
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const pasted = firstImage(event.clipboardData?.files);
      if (pasted) onFileChange(pasted);
    };
    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [onFileChange]);

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = firstImage(event.dataTransfer.files);
    if (dropped) onFileChange(dropped);
  };

  const shownUrl = file ? previewUrl : currentSrc;

  return (
    <label
      htmlFor={inputId}
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "group/drop relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center gap-tight overflow-hidden rounded-xl border border-dashed border-border bg-middle p-base text-center transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        isDragging && "border-primary bg-primary/10",
        shownUrl && "border-transparent",
      )}
    >
      <input
        id={inputId}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="sr-only"
        onChange={(event) => onFileChange(firstImage(event.target.files))}
      />
      {shownUrl ? (
        <>
          <Image
            src={shownUrl}
            alt="Screenshot preview"
            fill
            unoptimized
            className="object-cover"
          />
          <span className="glass-strong absolute right-tight bottom-tight rounded-full px-snug py-hairline text-caption opacity-0 transition-opacity group-hover/drop:opacity-100">
            Replace screenshot
          </span>
        </>
      ) : (
        <>
          <ImageUpIcon className="size-6 text-subtle-foreground" aria-hidden />
          <p className="font-heading text-body font-semibold">
            Drop the screenshot here
          </p>
          <p className="text-body-sm text-muted-foreground">
            Or click to browse, or paste it with Ctrl+V. PNG, JPG, or WebP.
          </p>
        </>
      )}
    </label>
  );
}
