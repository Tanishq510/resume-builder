"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate } from "@/components/nav/useNavigate";
import { builderHref } from "@/lib/routes";
import { useInProgressResume } from "./useInProgress";

/** "Start my resume", or "Continue your resume" when one is in progress. */
export function StartButton({ className = "" }: { className?: string }) {
  const navigate = useNavigate();
  const resume = useInProgressResume();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        navigate(builderHref(resume?.resumeId), { label: resume ? "Opening your resume…" : "Opening the builder…" });
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-7 py-4 text-base font-semibold transition hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 ${className}`}
    >
      {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
      {resume ? "Continue your resume" : "Start my resume"}
    </button>
  );
}
