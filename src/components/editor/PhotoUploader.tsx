"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useResumeStore } from "@/store/resumeStore";
import {
  PHOTO_ACCEPT,
  PHOTO_HEIGHT_PX,
  PHOTO_SIZE_LABEL,
  PHOTO_WIDTH_PX,
  processPhoto,
} from "@/lib/photo";
import { trackEvent } from "@/lib/analytics";

// Upload / replace / remove the profile photo. Every upload is cropped and
// resized to the standard passport size by processPhoto(), so whatever the
// user picks, templates always get a 350 × 450 px image.
export function PhotoUploader({ compact = false }: { compact?: boolean }) {
  const photo = useResumeStore((s) => s.resume.personalInfo.photo);
  const showPhoto = useResumeStore(
    (s) => s.resume.personalInfo.showPhoto !== false
  );
  const updatePhoto = useResumeStore((s) => s.updatePhoto);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const dataUrl = await processPhoto(file);
      updatePhoto({ photo: dataUrl, showPhoto: true });
      trackEvent("photo_uploaded");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't use that image.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
        aria-label={photo ? "Replace photo" : "Upload photo"}
        data-field="personal.photo"
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-slate-300 bg-slate-50 text-slate-400 hover:border-slate-500 hover:text-slate-600 ${
          compact ? "h-[63px] w-[49px]" : "h-[90px] w-[70px]"
        }`}
      >
        {busy ? (
          <Loader2 size={18} className="animate-spin" />
        ) : photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Your photo" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus size={20} />
        )}
      </button>
      <div className="min-w-0 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {photo ? "Replace photo" : "Upload photo"}
          </button>
          {photo && (
            <button
              type="button"
              onClick={() => updatePhoto({ photo: "", showPhoto: false })}
              className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-red-600"
            >
              <Trash2 size={12} /> Remove
            </button>
          )}
        </div>
        {photo && !compact && (
          <label className="mt-2 flex items-center gap-1.5 text-slate-600">
            <input
              type="checkbox"
              checked={showPhoto}
              onChange={(e) => updatePhoto({ showPhoto: e.target.checked })}
            />
            Show photo on resume
          </label>
        )}
        <p className="mt-1.5 leading-snug">
          Auto-cropped to {PHOTO_SIZE_LABEL}, {PHOTO_WIDTH_PX} × {PHOTO_HEIGHT_PX}{" "}
          px. JPG, PNG or WebP.
          {!compact && (
            <>
              {" "}
              Common in India, Europe and the Middle East; leave it off for US/UK
              applications — many ATS ignore or strip photos.
            </>
          )}
        </p>
        {error && <p className="mt-1 text-red-600">{error}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={PHOTO_ACCEPT}
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
